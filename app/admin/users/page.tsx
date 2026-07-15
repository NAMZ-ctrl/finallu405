import { requireAdmin } from "@/libs/auth-guard"

export default async function AdminUsers(){
    await requireAdmin()
    return (
        <><div>users</div></>
    )
}