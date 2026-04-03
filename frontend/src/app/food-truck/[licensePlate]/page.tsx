import { redirect } from 'next/navigation'

export default async function FoodTruckPage({ params }: { params: Promise<{ licensePlate: string }> }) {
  const { licensePlate } = await params
  redirect(`/food-truck/${encodeURIComponent(licensePlate)}/events`)
}
