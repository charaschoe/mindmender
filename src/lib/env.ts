// Environment variable validation and configuration
export function validateEnvironment() {
  const requiredEnvVars = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY'
  ];

  const missing = requiredEnvVars.filter(envVar => !process.env[envVar]);
  
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  // Validate Supabase URL format
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  if (!supabaseUrl.startsWith('https://') || !supabaseUrl.includes('.supabase.co')) {
    throw new Error('Invalid Supabase URL format');
  }

  // Validate Supabase anon key format (basic JWT structure check)
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
  if (!anonKey || !anonKey.includes('.')) {
    throw new Error('Invalid Supabase anon key format');
  }

  return {
    supabaseUrl,
    anonKey,
    isProduction: process.env.NODE_ENV === 'production'
  };
}

// Export validated environment variables
export const env = validateEnvironment();
