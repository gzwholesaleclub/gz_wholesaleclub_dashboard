import { createClient } from "https://esm.sh/@supabase/supabase-js@2.39.7"
import { Resend } from "npm:resend"

const resend = new Resend(Deno.env.get('RESEND_API'))
const supabaseAdmin = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
)

Deno.serve(async (req) => {
  try {
    const { record } = await req.json()

    // 1. Only process 'new_order_for_agent' events
    if (record?.event !== 'new_order_for_agent') {
      return new Response(JSON.stringify({ skipped: true }), { status: 200 })
    }

// 2. Fetch email AND verification status
    const { data: agent, error: agentError } = await supabaseAdmin
      .from('profiles')
      .select('email, is_email_verified') // Added is_email_verified here
      .eq('id', record.user_id)
      .single()

    if (agentError || !agent?.email) {
      throw new Error(`Could not find agent record for: ${record.user_id}`)
    }

    // 3. THE VERIFICATION CHECK
    // If the agent is not verified, stop here. 
    // Status 200 is used because it's a "successful skip" rather than a server crash.
    if (agent.is_email_verified !== true) {
      console.log(`Skipping: Agent ${agent.email} is not verified.`)
      return new Response(JSON.stringify({ 
        success: false, 
        message: "Notification skipped: Email not verified" 
      }), { status: 200 })
    }

    // 3. Send the email using the message already in the table
const { data, error } = await resend.emails.send({
      from: 'GZ Orders <notifications@updates.gzwholesaleclub.com>',
      to: [agent.email],
      subject: `🔔 New Order Received`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <style>
            .body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; background-color: #f9f9f9; padding: 20px; }
            .container { max-width: 600px; margin: 0 auto; background: #ffffff; border-radius: 8px; border: 1px solid #eeeeee; overflow: hidden; }
            .header { background-color: #1a1a1a; color: #ffffff; padding: 25px; text-align: center; }
            .header h2 { margin: 0; font-size: 20px; letter-spacing: 1px; text-transform: uppercase; }
            .content { padding: 30px; color: #333333; line-height: 1.6; }
            .message-box { background-color: #f4f7f6; border-left: 4px solid #007bff; padding: 20px; margin: 20px 0; font-size: 16px; color: #444; }
            .button { display: inline-block; background-color: #007bff; color: #ffffff !important; padding: 14px 25px; text-decoration: none; border-radius: 4px; font-weight: bold; margin-top: 10px; }
            .footer { background-color: #f1f1f1; padding: 15px; text-align: center; color: #888; font-size: 12px; }
            .badge { background: #e1f0ff; color: #007bff; padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: bold; text-transform: uppercase; }
          </style>
        </head>
        <body>
          <div class="body">
            <div class="container">
              <div class="header">
                <h2>GZ Wholesale Club</h2>
              </div>
              <div class="content">
                <span class="badge">Sales Agent Update</span>
                <h3 style="margin-top: 15px;">New Order Assignment</h3>
                <p>Hello,</p>
                
                <div class="message-box">
                  ${record.message}
                </div>
              </div>
              <div class="footer">
                This is an automated notification. <br />
                &copy; 2026 GZ Wholesale Club
              </div>
            </div>
          </div>
        </body>
        </html>
      `
    })

    if (error) throw error

    return new Response(JSON.stringify({ success: true, to: agent.email }), { status: 200 })

  } catch (error) {
    console.error("Error:", error.message)
    return new Response(JSON.stringify({ error: error.message }), { status: 500 })
  }
})