"use client";

import { Upload, X } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
	FileUpload,
	FileUploadDropzone,
	FileUploadItem,
	FileUploadItemDelete,
	FileUploadItemMetadata,
	FileUploadItemPreview,
	FileUploadList,
	FileUploadTrigger,
} from "@/components/ui/file-upload";

interface Props {
	formValue: File[];
	onFormValueChange: (files: File[]) => void;
	maxFiles: number;
	maxSize?: number; // in bytes, default is 2MB
	disabled?: boolean;
}

export function validateSpreadsheet(
	file: File,
	maxSize = 2 * 1024 * 1024,
): string | null {
	if (!/\.xlsx$/i.test(file.name)) {
		return "Selecione um arquivo Excel (.xlsx)";
	}
	if (file.size > maxSize) {
		return `O arquivo deve ter até ${maxSize / (1024 * 1024)} MB`;
	}
	return null;
}

export default function FileUploader({
	formValue,
	onFormValueChange,
	maxFiles,
	disabled,
	maxSize,
}: Props) {
	const onFileValidate = React.useCallback(
		(file: File) => validateSpreadsheet(file, maxSize),
		[maxSize],
	);

	const onFileReject = React.useCallback((file: File, message: string) => {
		toast.error(message, {
			description: `Arquivo "${file.name.length > 20 ? `${file.name.slice(0, 20)}...` : file.name}" foi rejeitado`,
		});
	}, []);

	return (
		<FileUpload
			value={formValue}
			onValueChange={onFormValueChange}
			onFileValidate={onFileValidate}
			onFileReject={onFileReject}
			disabled={disabled}
			accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
			maxFiles={maxFiles}
			className="w-full"
		>
			<FileUploadDropzone>
				<div className="flex flex-col items-center gap-1">
					<div className="flex items-center justify-center rounded-full border p-2.5">
						<Upload className="size-6 text-muted-foreground" />
					</div>
					<p className="font-medium text-sm">Arraste e solte o arquivo aqui</p>
					<p className="text-muted-foreground text-xs">ou clique para buscar</p>
				</div>
				<FileUploadTrigger asChild>
					<Button variant="outline" size="sm" className="mt-2 w-fit">
						Buscar arquivo
					</Button>
				</FileUploadTrigger>
			</FileUploadDropzone>
			<FileUploadList>
				{formValue.map((file, index) => (
					<FileUploadItem key={`${file.name}-${index}`} value={file}>
						<FileUploadItemPreview />
						<FileUploadItemMetadata />
						<FileUploadItemDelete asChild>
							<Button variant="ghost" size="icon" className="size-7">
								<X />
							</Button>
						</FileUploadItemDelete>
					</FileUploadItem>
				))}
			</FileUploadList>
		</FileUpload>
	);
}
