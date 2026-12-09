import BackupPanel from "@/components/backup/backup-panel";
import { requireSession } from "@/lib/session";

export default async function BackupPage() {
	await requireSession();
	return (
		<div className="px-4 sm:px-10 size-full">
			<h1 className="container text-2xl font-bold text-center md:text-start">
				Backup
			</h1>
			<BackupPanel />
		</div>
	);
}
