import { getOrderSummary } from "@/actions/order.action";
import { auth } from "@/auth"
import { Metadata } from "next"
import { requireAdmin } from "@/libs/auth-guard"
import OverviewClient from "@/components/admin/admin-overview-client";
export const metadata: Metadata = {
    title: 'Admin Dashboard'
}

export default async function AdminOverviewPage(){
    await requireAdmin()
    const session = await auth();
    if (session?.user.role !== "admin") throw new Error("user not authorized");

    const summary = await getOrderSummary();
    console.log(summary);
    return (
        <OverviewClient summary={summary}/>
    )
}