import { supabase } from '@/lib/supabase'
import ReportForm from '@/components/ReportForm'

export default async function ReportPage() {
  const { data: categories, error } = await supabase
    .from('categories')
    .select('*')
    .order('display_order')

  if (error) {
    return <div>Error loading categories: {error.message}</div>
  }

  return (
    <div style={{ padding: '2rem' }}>
      <h1>Report Fly-Tipping</h1>
      <ReportForm categories={categories} />
    </div>
  )
}