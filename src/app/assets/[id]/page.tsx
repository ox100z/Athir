import { WorkspaceShell } from '@/components/workspace/WorkspaceShell';
export default async function AssetDetailPage({ params }: { params: Promise<{ id: string }> }) { const { id } = await params; return <WorkspaceShell route={`/assets/${id}`} />; }
