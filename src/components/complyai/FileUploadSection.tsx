
'use client';

import type { UploadedFile } from '@/lib/complyai-types';
import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { IconUpload, IconPdf, IconImage, IconCsv, IconStatusOk, IconStatusError } from '@/components/complyai/icons';
import { X } from 'lucide-react';
import { v4 as uuidv4 } from 'uuid';

interface FileUploadSectionProps {
  onSubmit: (customerName: string, kycFiles: UploadedFile[], transactionLogs: UploadedFile[]) => Promise<void>;
  isSubmitting: boolean;
}

const MAX_FILE_SIZE_MB = 10;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

const readFileAsDataUri = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export function FileUploadSection({ onSubmit, isSubmitting }: FileUploadSectionProps) {
  const [customerName, setCustomerName] = useState('');
  const [kycFiles, setKycFiles] = useState<UploadedFile[]>([]);
  const [transactionLogs, setTransactionLogs] = useState<UploadedFile[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleFileProcessing = async (acceptedFiles: File[], fileListSetter: React.Dispatch<React.SetStateAction<UploadedFile[]>>, allowedTypes: string[]) => {
    for (const file of acceptedFiles) {
      const fileId = uuidv4();
      const preliminaryFile: UploadedFile = {
        id: fileId,
        name: file.name,
        type: file.type,
        size: file.size,
        dataUri: '', // Will be filled
        uploadProgress: 0,
        status: 'pending',
      };

      fileListSetter(prev => [...prev, preliminaryFile]);

      if (file.size > MAX_FILE_SIZE_BYTES) {
        fileListSetter(prev => prev.map(f => f.id === fileId ? { ...f, status: 'error', errorMessage: `File exceeds ${MAX_FILE_SIZE_MB}MB limit` } : f));
        continue;
      }

      if (!allowedTypes.includes(file.type) && !allowedTypes.some(type => file.name.endsWith(type))) {
         // check for .pdf, .png etc if mime type is octet-stream
        const isAllowedExtension = allowedTypes.some(type => file.name.toLowerCase().endsWith(type.startsWith('.') ? type : `.${type}`));
        if (!isAllowedExtension && !allowedTypes.includes(file.type)) {
           fileListSetter(prev => prev.map(f => f.id === fileId ? { ...f, status: 'error', errorMessage: `Invalid file type. Allowed: ${allowedTypes.join(', ')}` } : f));
           continue;
        }
      }
      
      try {
        // Simulate progress for reading file
        fileListSetter(prev => prev.map(f => f.id === fileId ? { ...f, status: 'uploading', uploadProgress: 30 } : f));
        const dataUri = await readFileAsDataUri(file);
        fileListSetter(prev => prev.map(f => f.id === fileId ? { ...f, dataUri, uploadProgress: 100, status: 'uploaded' } : f));
      } catch (error) {
        console.error("Error reading file:", error);
        fileListSetter(prev => prev.map(f => f.id === fileId ? { ...f, status: 'error', errorMessage: 'Error reading file' } : f));
      }
    }
  };

  const onDropKyc = useCallback((acceptedFiles: File[]) => {
    handleFileProcessing(acceptedFiles, setKycFiles, ['application/pdf', 'image/jpeg', 'image/png', '.pdf', '.jpg', '.jpeg', '.png']);
  }, []);

  const onDropTx = useCallback((acceptedFiles: File[]) => {
    handleFileProcessing(acceptedFiles, setTransactionLogs, ['text/csv', '.csv']);
  }, []);

  const { getRootProps: getKycRootProps, getInputProps: getKycInputProps, isDragActive: isKycDragActive } = useDropzone({ onDrop: onDropKyc, multiple: true });
  const { getRootProps: getTxRootProps, getInputProps: getTxInputProps, isDragActive: isTxDragActive } = useDropzone({ onDrop: onDropTx, multiple: true });

  const removeFile = (fileId: string, type: 'kyc' | 'tx') => {
    if (type === 'kyc') setKycFiles(prev => prev.filter(f => f.id !== fileId));
    else setTransactionLogs(prev => prev.filter(f => f.id !== fileId));
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    if (!customerName.trim()) newErrors.customerName = "Customer name is required.";
    if (kycFiles.filter(f=>f.status === 'uploaded').length === 0) newErrors.kycFiles = "At least one KYC document is required.";
    if (transactionLogs.filter(f=>f.status === 'uploaded').length === 0) newErrors.transactionLogs = "At least one transaction log is required.";
    if (kycFiles.some(f => f.status === 'error') || transactionLogs.some(f => f.status === 'error')) {
        newErrors.fileErrors = "Please resolve file errors before submitting.";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;

    const validKycFiles = kycFiles.filter(f => f.status === 'uploaded');
    const validTxLogs = transactionLogs.filter(f => f.status === 'uploaded');

    await onSubmit(customerName, validKycFiles, validTxLogs);
    // Optionally clear form after successful submission, or let parent handle it
    // setCustomerName('');
    // setKycFiles([]);
    // setTransactionLogs([]);
  };

  const renderFileList = (files: UploadedFile[], type: 'kyc' | 'tx') => (
    <ScrollArea className="h-40 mt-2 border rounded-md p-2">
      {files.length === 0 && <p className="text-sm text-muted-foreground text-center py-4">No files added yet.</p>}
      {files.map(file => (
        <div key={file.id} className="flex items-center justify-between p-2 border-b last:border-b-0">
          <div className="flex items-center gap-2 overflow-hidden">
            {file.type.startsWith('image/') ? <IconImage className="w-5 h-5 text-accent" /> :
             file.type === 'application/pdf' || file.name.endsWith('.pdf') ? <IconPdf className="w-5 h-5 text-accent" /> :
             file.type === 'text/csv' || file.name.endsWith('.csv') ? <IconCsv className="w-5 h-5 text-accent" /> :
             <IconUpload className="w-5 h-5 text-muted-foreground" />}
            <span className="text-sm truncate" title={file.name}>{file.name}</span>
            <span className="text-xs text-muted-foreground whitespace-nowrap">({(file.size / 1024).toFixed(1)} KB)</span>
          </div>
          <div className="flex items-center gap-2">
            {file.status === 'uploading' && <Progress value={file.uploadProgress} className="w-20 h-2" />}
            {file.status === 'uploaded' && <IconStatusOk className="w-5 h-5" />}
            {file.status === 'error' && <IconStatusError className="w-5 h-5" titleAccess={file.errorMessage}/>}
            <Button variant="ghost" size="sm" onClick={() => removeFile(file.id, type)} aria-label={`Remove ${file.name}`}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      ))}
      {files.some(f => f.status === 'error') && (
        <p className="text-xs text-destructive mt-1 p-1">One or more files have errors. Hover over error icon for details.</p>
      )}
    </ScrollArea>
  );

  const dropzoneClasses = "flex flex-col items-center justify-center p-6 border-2 border-dashed rounded-md cursor-pointer hover:border-primary transition-colors";
  const activeDropzoneClasses = "border-primary bg-accent/10";

  return (
    <Card className="w-full shadow-lg">
      <CardHeader>
        <CardTitle className="font-headline text-2xl">New Compliance Application</CardTitle>
        <CardDescription>Upload KYC documents and transaction logs for AI analysis.</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <Label htmlFor="customerName" className="text-base">Customer Name</Label>
            <Input
              id="customerName"
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Enter customer's full name"
              className="mt-1 text-base"
              aria-invalid={!!errors.customerName}
              aria-describedby={errors.customerName ? "customerName-error" : undefined}
            />
            {errors.customerName && <p id="customerName-error" className="text-sm text-destructive mt-1">{errors.customerName}</p>}
          </div>

          <div>
            <Label className="text-base">KYC Documents (PDF, JPG, PNG)</Label>
            <div {...getKycRootProps()} className={`${dropzoneClasses} ${isKycDragActive ? activeDropzoneClasses : ''}`}>
              <input {...getKycInputProps()} />
              <IconUpload className="w-10 h-10 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">
                {isKycDragActive ? "Drop files here..." : "Drag 'n' drop KYC files here, or click to select"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">Max file size: {MAX_FILE_SIZE_MB}MB per file.</p>
            </div>
            {renderFileList(kycFiles, 'kyc')}
            {errors.kycFiles && <p className="text-sm text-destructive mt-1">{errors.kycFiles}</p>}
          </div>

          <div>
            <Label className="text-base">Transaction Logs (CSV)</Label>
            <div {...getTxRootProps()} className={`${dropzoneClasses} ${isTxDragActive ? activeDropzoneClasses : ''}`}>
              <input {...getTxInputProps()} />
              <IconUpload className="w-10 h-10 text-muted-foreground mb-2" />
              <p className="text-sm text-muted-foreground">
                {isTxDragActive ? "Drop files here..." : "Drag 'n' drop transaction logs here, or click to select"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">Max file size: {MAX_FILE_SIZE_MB}MB per file.</p>
            </div>
            {renderFileList(transactionLogs, 'tx')}
            {errors.transactionLogs && <p className="text-sm text-destructive mt-1">{errors.transactionLogs}</p>}
          </div>
          
          {errors.fileErrors && <p className="text-sm text-destructive mt-1">{errors.fileErrors}</p>}

          <Button type="submit" className="w-full text-base py-3 bg-accent hover:bg-accent/90" disabled={isSubmitting}>
            {isSubmitting ? 'Processing...' : 'Submit for Analysis'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
