import { redirect } from 'next/navigation'

export default function DevRootRedirect() {
    redirect('/dev/reports')
}
