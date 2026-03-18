import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.49.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    console.log('Starting task-due-notifications check...');

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get all users with their notification preferences
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('user_id, notification_delay_hours');

    if (profilesError) {
      console.error('Error fetching profiles:', profilesError);
      throw profilesError;
    }

    console.log(`Found ${profiles?.length || 0} profiles to check`);

    const now = new Date();
    let totalNotificationsCreated = 0;
    let totalTasksChecked = 0;

    // Process each user with their custom delay preference
    for (const profile of profiles || []) {
      const delayHours = profile.notification_delay_hours || 24;
      const deadlineWindow = new Date(now.getTime() + delayHours * 60 * 60 * 1000);

      console.log(`Checking user ${profile.user_id} with ${delayHours}h delay`);

      // Find tasks that:
      // 1. Have a due_date within the user's notification window
      // 2. Are not done or archived
      // 3. Belong to this user
      const { data: tasks, error: tasksError } = await supabase
        .from('tasks')
        .select('id, title, due_date')
        .eq('user_id', profile.user_id)
        .gte('due_date', now.toISOString())
        .lte('due_date', deadlineWindow.toISOString())
        .neq('status', 'done')
        .eq('is_archived', false);

      if (tasksError) {
        console.error('Error fetching tasks:', tasksError);
        continue;
      }

      totalTasksChecked += tasks?.length || 0;

      for (const task of tasks || []) {
        // Check if a notification already exists for this task
        const { data: existingNotification, error: notifCheckError } = await supabase
          .from('notifications')
          .select('id')
          .eq('user_id', profile.user_id)
          .eq('type', 'task_due')
          .like('link', `%task_id=${task.id}%`)
          .maybeSingle();

        if (notifCheckError) {
          console.error('Error checking existing notification:', notifCheckError);
          continue;
        }

        if (existingNotification) {
          console.log(`Notification already exists for task ${task.id}, skipping`);
          continue;
        }

        // Calculate time remaining
        const dueDate = new Date(task.due_date);
        const hoursRemaining = Math.round((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60));
        
        let timeMessage = '';
        if (hoursRemaining <= 1) {
          timeMessage = "moins d'une heure";
        } else if (hoursRemaining < 24) {
          timeMessage = `${hoursRemaining} heures`;
        } else {
          timeMessage = `${Math.round(hoursRemaining / 24)} jour(s)`;
        }

        // Create notification
        const { error: insertError } = await supabase
          .from('notifications')
          .insert({
            user_id: profile.user_id,
            type: 'task_due',
            title: `⏰ "${task.title}" arrive à échéance`,
            message: `Cette tâche doit être terminée dans ${timeMessage}.`,
            link: `/tasks?task_id=${task.id}`,
          });

        if (insertError) {
          console.error('Error creating notification:', insertError);
          continue;
        }

        console.log(`Created notification for task ${task.id}`);
        totalNotificationsCreated++;
      }
    }

    console.log(`Finished. Created ${totalNotificationsCreated} notifications for ${totalTasksChecked} tasks checked.`);

    return new Response(
      JSON.stringify({ 
        message: 'Task due notifications processed', 
        tasksChecked: totalTasksChecked,
        notificationsCreated: totalNotificationsCreated 
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error('Error in task-due-notifications:', error);
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
