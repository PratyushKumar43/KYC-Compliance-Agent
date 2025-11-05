import { FileText, ImageIcon, FileSpreadsheet, ShieldCheck, ShieldAlert, ShieldX, LucideProps, Bot, CheckCircle, XCircle, AlertTriangle, Clock, User, Download, Edit3, Search, Filter, ExternalLink, Eye, UploadCloud } from 'lucide-react';

export const ComplyAiLogo = (props: LucideProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
    <line x1="12" y1="22" x2="12" y2="12" />
    <line x1="20" y1="19" x2="22" y2="20" />
    <line x1="4" y1="19" x2="2" y2="20" />
  </svg>
);

export const IconPdf = (props: LucideProps) => <FileText {...props} />;
export const IconImage = (props: LucideProps) => <ImageIcon {...props} />;
export const IconCsv = (props: LucideProps) => <FileSpreadsheet {...props} />;

export const IconRiskLow = (props: LucideProps) => <ShieldCheck className="text-green-500" {...props} />;
export const IconRiskMedium = (props: LucideProps) => <ShieldAlert className="text-yellow-500" {...props} />;
export const IconRiskHigh = (props: LucideProps) => <ShieldX className="text-red-500" {...props} />;

export const IconAi = (props: LucideProps) => <Bot {...props} />;
export const IconStatusOk = (props: LucideProps) => <CheckCircle className="text-green-500" {...props} />;
export const IconStatusError = (props: LucideProps) => <XCircle className="text-red-500" {...props} />;
export const IconStatusWarning = (props: LucideProps) => <AlertTriangle className="text-yellow-500" {...props} />;
export const IconStatusPending = (props: LucideProps) => <Clock className="text-blue-500" {...props} />;

export const IconUser = (props: LucideProps) => <User {...props} />;
export const IconDownload = (props: LucideProps) => <Download {...props} />;
export const IconEdit = (props: LucideProps) => <Edit3 {...props} />;
export const IconSearch = (props: LucideProps) => <Search {...props} />;
export const IconFilter = (props: LucideProps) => <Filter {...props} />;
export const IconExternalLink = (props: LucideProps) => <ExternalLink {...props} />;
export const IconEye = (props: LucideProps) => <Eye {...props} />;
export const IconUpload = (props: LucideProps) => <UploadCloud {...props} />;
