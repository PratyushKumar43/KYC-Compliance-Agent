
'use client';

import type { CustomerApplication } from '@/lib/complyai-types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { IconUser, IconRiskLow, IconRiskMedium, IconRiskHigh, IconStatusWarning, IconSearch, IconFilter } from '@/components/complyai/icons';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import React, { useState, useMemo } from 'react';

interface ApplicationListProps {
  applications: CustomerApplication[];
  onSelectApplication: (applicationId: string) => void;
  onNewApplication: () => void;
}

const getRiskIconAndColor = (riskScore?: 'Low' | 'Medium' | 'High') => {
  if (!riskScore) return { Icon: IconStatusWarning, colorClass: 'text-muted-foreground' };
  switch (riskScore) {
    case 'Low': return { Icon: IconRiskLow, colorClass: 'text-green-500' };
    case 'Medium': return { Icon: IconRiskMedium, colorClass: 'text-yellow-500' };
    case 'High': return { Icon: IconRiskHigh, colorClass: 'text-red-500' };
    default: return { Icon: IconStatusWarning, colorClass: 'text-muted-foreground' };
  }
};


const renderStatusBadge = (status: CustomerApplication['status']) => {
    let variant: 'default' | 'secondary' | 'destructive' | 'outline' = 'outline';
    if (status === 'Approved') variant = 'default'; // green-ish
    else if (status === 'Rejected' || status === 'Error') variant = 'destructive';
    else if (status === 'PendingReview' || status === 'Escalated') variant = 'secondary'; // yellow/orange-ish
    else if (status === 'Processing' || status === 'New') variant = 'outline'; // neutral
    
    return <Badge variant={variant}>{status}</Badge>;
};


export function ApplicationList({ applications, onSelectApplication, onNewApplication }: ApplicationListProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [riskFilter, setRiskFilter] = useState<string>('all'); // 'all', 'Low', 'Medium', 'High'
  const [statusFilter, setStatusFilter] = useState<string>('all'); // 'all', 'PendingReview', etc.

  const filteredApplications = useMemo(() => {
    return applications.filter(app => {
      const nameMatch = app.customerName.toLowerCase().includes(searchTerm.toLowerCase());
      const riskMatch = riskFilter === 'all' || (app.complianceSummary?.riskScore || 'N/A') === riskFilter;
      const statusMatch = statusFilter === 'all' || app.status === statusFilter;
      return nameMatch && riskMatch && statusMatch;
    });
  }, [applications, searchTerm, riskFilter, statusFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h1 className="font-headline text-3xl text-primary">Compliance Applications</h1>
        <Button onClick={onNewApplication} className="bg-accent hover:bg-accent/90">
          Add New Application
        </Button>
      </div>
      
      <Card className="shadow-md">
        <CardHeader>
          <CardTitle>Filter & Search Applications</CardTitle>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
            <div className="relative">
              <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input 
                placeholder="Search by customer name..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={riskFilter} onValueChange={setRiskFilter}>
              <SelectTrigger className="w-full">
                <IconFilter className="mr-2 h-4 w-4 text-muted-foreground" />
                <SelectValue placeholder="Filter by Risk Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Risk Levels</SelectItem>
                <SelectItem value="Low">Low Risk</SelectItem>
                <SelectItem value="Medium">Medium Risk</SelectItem>
                <SelectItem value="High">High Risk</SelectItem>
                <SelectItem value="N/A">N/A (Not Processed)</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full">
                <IconFilter className="mr-2 h-4 w-4 text-muted-foreground" />
                <SelectValue placeholder="Filter by Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="New">New</SelectItem>
                <SelectItem value="Processing">Processing</SelectItem>
                <SelectItem value="PendingReview">Pending Review</SelectItem>
                <SelectItem value="Approved">Approved</SelectItem>
                <SelectItem value="Escalated">Escalated</SelectItem>
                <SelectItem value="Rejected">Rejected</SelectItem>
                <SelectItem value="Error">Error</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          {filteredApplications.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No applications match your criteria, or no applications submitted yet.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredApplications.map(app => {
                const { Icon, colorClass } = getRiskIconAndColor(app.complianceSummary?.riskScore);
                return (
                  <Card key={app.id} className="hover:shadow-lg transition-shadow duration-200 flex flex-col">
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-lg font-semibold flex items-center gap-2"><IconUser className="w-5 h-5 text-primary"/> {app.customerName}</CardTitle>
                        <Icon className={`w-6 h-6 ${colorClass}`} />
                      </div>
                      <CardDescription className="text-xs">ID: {app.id.substring(0,8)}...</CardDescription>
                    </CardHeader>
                    <CardContent className="flex-grow space-y-2">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">Overall Risk:</span>
                        <Badge variant={app.complianceSummary?.riskScore ? (app.complianceSummary.riskScore === 'High' ? 'destructive' : app.complianceSummary.riskScore === 'Medium' ? 'secondary' : 'default') : 'outline'}>
                            {app.complianceSummary?.riskScore || 'N/A'}
                        </Badge>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-muted-foreground">Status:</span>
                        {renderStatusBadge(app.status)}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        Last Updated: {format(new Date(app.lastUpdatedAt), "MMM d, yyyy p")}
                      </p>
                    </CardContent>
                    <div className="p-4 border-t">
                      <Button onClick={() => onSelectApplication(app.id)} className="w-full" variant="outline">
                        View Details
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
