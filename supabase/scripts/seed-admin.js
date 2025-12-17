import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  'http://127.0.0.1:54321',
  'sb_secret_N7UND0UgjKTVK-Uodkm0Hg_xSvEMPvz' // local service role key
)

async function seedAdmin() {
  // 1️⃣ Check if user already exists
  const { data: users, error: listError } =
    await supabase.auth.admin.listUsers()

  if (listError) {
    console.error('List users error:', listError)
    process.exit(1)
  }

  let adminUser = users.users.find(
    u => u.email === 'admin@example.com'
  )

  // 2️⃣ Create user if missing
  if (!adminUser) {
    const { data, error } =
      await supabase.auth.admin.createUser({
        email: 'admin@example.com',
        password: 'admin@123',
        email_confirm: true,
      })

    if (error) {
      console.error('Create user error:', error)
      process.exit(1)
    }

    adminUser = data.user
    console.log('✅ Admin auth user created')
  } else {
    console.log('ℹ️ Admin auth user already exists')
  }

  // 3️⃣ Ensure profile role = admin
  const { error: profileError } = await supabase
    .from('profiles')
    .update({ role: 'admin' })
    .eq('id', adminUser.id)

  if (profileError) {
    console.error('Profile update error:', profileError)
    process.exit(1)
  }

  console.log('✅ Admin profile role set to admin')
}

seedAdmin()
