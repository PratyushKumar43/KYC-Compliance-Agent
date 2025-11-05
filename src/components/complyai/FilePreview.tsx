
'use client';

import type { UploadedFile } from '@/lib/complyai-types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { X } from 'lucide-react';
import Image from 'next/image';

interface FilePreviewProps {
  file: UploadedFile | null;
  isOpen: boolean;
  onClose: () => void;
}

// Basic CSV parser
const parseCsv = (csvText: string): string[][] => {
  const rows = csvText.split('\n').filter(row => row.trim() !== '');
  return rows.map(row => row.split(',').map(cell => cell.trim()));
};

export function FilePreview({ file, isOpen, onClose }: FilePreviewProps) {
  if (!file) return null;

  let content = null;
  const fileType = file.type.split('/')[1] || file.name.split('.').pop();

  if (file.dataUri) {
    if (fileType === 'pdf') {
      content = (
        <iframe src={file.dataUri} title={file.name} className="w-full h-[70vh]" />
      );
    } else if (['jpeg', 'jpg', 'png', 'gif', 'webp'].includes(fileType!)) {
      content = (
        <div className="relative w-full h-[70vh] flex items-center justify-center">
           <Image src={file.dataUri} alt={file.name} layout="fill" objectFit="contain" data-ai-hint="document scan"/>
        </div>
      );
    } else if (fileType === 'csv') {
      try {
        // Extract base64 data from data URI
        const base64Data = file.dataUri.split(',')[1];
        const csvText = Buffer.from(base64Data, 'base64').toString('utf-8');
        const parsedData = parseCsv(csvText);
        content = (
          <ScrollArea className="h-[70vh] border rounded-md">
            <Table>
              {parsedData.length > 0 && (
                <TableHeader>
                  <TableRow>
                    {parsedData[0].map((header, index) => (
                      <TableHead key={index}>{header}</TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
              )}
              <TableBody>
                {parsedData.slice(1).map((row, rowIndex) => (
                  <TableRow key={rowIndex}>
                    {row.map((cell, cellIndex) => (
                      <TableCell key={cellIndex}>{cell}</TableCell>
                    ))}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {parsedData.length === 0 && <p className="p-4 text-center text-muted-foreground">CSV is empty or could not be parsed.</p>}
          </ScrollArea>
        );
      } catch (e) {
        content = <p className="text-destructive">Error parsing CSV file.</p>;
        console.error("CSV Parsing error:", e);
      }
    } else {
      content = <p className="text-muted-foreground">Preview not available for this file type. You can try downloading it.</p>;
    }
  } else {
    content = <p className="text-muted-foreground">File data not available for preview.</p>;
  }


  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl w-full h-[90vh] flex flex-col p-0">
        <DialogHeader className="p-4 border-b">
          <DialogTitle className="font-headline">{file.name}</DialogTitle>
          <DialogDescription>
            Type: {file.type} | Size: {(file.size / 1024).toFixed(1)} KB
          </DialogDescription>
        </DialogHeader>
        <div className="flex-grow overflow-auto p-4">
          {content}
        </div>
        <div className="p-4 border-t flex justify-end">
            <DialogClose asChild>
                <Button variant="outline">Close Preview</Button>
            </DialogClose>
        </div>
      </DialogContent>
    </Dialog>
  );
}
