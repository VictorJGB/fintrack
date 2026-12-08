export interface BankDetails {
	legal_name: string;
	nickname?: string | null;
	cnpj?: string | null;
	code?: number | null;
	ispb?: string | null;
}

export default interface Bank extends BankDetails {
	_id: string;
}

export interface DirectoryBank {
	ispb: string;
	name: string;
	fullName: string;
	code: number | null;
}
