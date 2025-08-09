'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Send, Mail, Eye } from 'lucide-react';
import { EmailTemplate, Invoice } from '@/types';

interface SendEmailFormProps {
  invoice: Invoice & { client: any };
  trigger: React.ReactNode;
  onSuccess?: () => void;
}

export function SendEmailForm({ invoice, trigger, onSuccess }: SendEmailFormProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [selectedTemplateId, setSelectedTemplateId] = useState('');
  const [customSubject, setCustomSubject] = useState('');
  const [customBody, setCustomBody] = useState('');
  const [previewMode, setPreviewMode] = useState(false);

  useEffect(() => {
    if (open) {
      fetchTemplates();
    }
  }, [open]);

  const fetchTemplates = async () => {
    try {
      const response = await fetch('/api/templates');
      const data = await response.json();
      if (data.templates) {
        setTemplates(data.templates);
        // Set default template as selected
        const defaultTemplate = data.templates.find((t: EmailTemplate) => t.isDefault);
        if (defaultTemplate) {
          setSelectedTemplateId(defaultTemplate.id);
        }
      }
    } catch (error) {
      console.error('Error fetching templates:', error);
    }
  };

  const selectedTemplate = templates.find(t => t.id === selectedTemplateId);

  const renderPreview = () => {
    if (!selectedTemplate) return '';

    const variables = {
      '{{clientName}}': invoice.client?.name || 'Client',
      '{{invoiceNumber}}': invoice.invoiceNumber,
      '{{total}}': `$${invoice.total.toFixed(2)}`,
      '{{dueDate}}': new Date(invoice.dueDate).toLocaleDateString(),
      '{{companyName}}': 'NoMoney Corp',
      '{{issueDate}}': new Date(invoice.issueDate).toLocaleDateString(),
      '{{subtotal}}': `$${invoice.subtotal.toFixed(2)}`,
      '{{tax}}': `$${invoice.tax.toFixed(2)}`,
    };

    let subject = customSubject || selectedTemplate.subject;
    let body = customBody || selectedTemplate.body;

    Object.entries(variables).forEach(([variable, value]) => {
      const regex = new RegExp(variable.replace(/[{}]/g, '\\$&'), 'g');
      subject = subject.replace(regex, value);
      body = body.replace(regex, value);
    });

    return { subject, body };
  };

  const handleSend = async () => {
    if (!selectedTemplateId) {
      alert('Please select an email template');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`/api/invoices/${invoice.id}/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateId: selectedTemplateId,
          customSubject: customSubject || undefined,
          customBody: customBody || undefined,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setOpen(false);
        alert('Invoice sent successfully! (Demo mode - check console for details)');
        onSuccess?.();
      } else {
        alert(data.error || 'Failed to send invoice');
      }
    } catch (error) {
      console.error('Error sending invoice:', error);
      alert('Failed to send invoice');
    } finally {
      setLoading(false);
    }
  };

  const preview = renderPreview();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Send className="w-5 h-5" />
            Send Invoice {invoice.invoiceNumber}
          </DialogTitle>
          <DialogDescription>
            Send this invoice to {invoice.client?.name} at {invoice.client?.email}
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-6 mt-6">
          {/* Form */}
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="template">Email Template</Label>
              <Select value={selectedTemplateId} onValueChange={setSelectedTemplateId}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a template" />
                </SelectTrigger>
                <SelectContent>
                  {templates.map((template) => (
                    <SelectItem key={template.id} value={template.id}>
                      {template.name}
                      {template.isDefault && (
                        <Badge variant="secondary" className="ml-2 text-xs">
                          Default
                        </Badge>
                      )}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="subject">Custom Subject (optional)</Label>
              <Input
                id="subject"
                value={customSubject}
                onChange={(e) => setCustomSubject(e.target.value)}
                placeholder={selectedTemplate?.subject}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="body">Custom Body (optional)</Label>
              <Textarea
                id="body"
                value={customBody}
                onChange={(e) => setCustomBody(e.target.value)}
                placeholder={selectedTemplate?.body}
                rows={8}
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button onClick={handleSend} disabled={loading} className="flex-1">
                {loading ? 'Sending...' : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Send Invoice
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => setPreviewMode(!previewMode)}
              >
                <Eye className="w-4 h-4 mr-2" />
                {previewMode ? 'Hide Preview' : 'Preview'}
              </Button>
            </div>
          </div>

          {/* Preview */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Email Preview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <Label className="text-xs text-muted-foreground">To:</Label>
                  <p className="text-sm">{invoice.client?.email}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Subject:</Label>
                  <p className="text-sm font-medium">{preview.subject}</p>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Body:</Label>
                  <div className="text-sm bg-muted p-3 rounded-md max-h-64 overflow-y-auto whitespace-pre-wrap">
                    {preview.body}
                  </div>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Attachment:</Label>
                  <p className="text-sm">{invoice.invoiceNumber}.pdf</p>
                </div>
              </CardContent>
            </Card>

            {selectedTemplate && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-xs text-muted-foreground">
                    Template Variables
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-1 text-xs">
                    <div>{'{{clientName}}'}</div>
                    <div>{invoice.client?.name}</div>
                    <div>{'{{invoiceNumber}}'}</div>
                    <div>{invoice.invoiceNumber}</div>
                    <div>{'{{total}}'}</div>
                    <div>${invoice.total.toFixed(2)}</div>
                    <div>{'{{dueDate}}'}</div>
                    <div>{new Date(invoice.dueDate).toLocaleDateString()}</div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}