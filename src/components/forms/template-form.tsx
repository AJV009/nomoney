'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Info } from 'lucide-react';
import { EmailTemplate } from '@/types';

interface TemplateFormProps {
  template?: EmailTemplate;
  trigger: React.ReactNode;
  onSuccess?: () => void;
}

const availableVariables = [
  { name: '{{clientName}}', description: 'Client\'s name' },
  { name: '{{invoiceNumber}}', description: 'Invoice number' },
  { name: '{{total}}', description: 'Invoice total amount' },
  { name: '{{dueDate}}', description: 'Invoice due date' },
  { name: '{{companyName}}', description: 'Your company name' },
  { name: '{{issueDate}}', description: 'Invoice issue date' },
  { name: '{{subtotal}}', description: 'Invoice subtotal' },
  { name: '{{tax}}', description: 'Tax amount' },
];

export function TemplateForm({ template, trigger, onSuccess }: TemplateFormProps) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: template?.name || '',
    subject: template?.subject || '',
    body: template?.body || '',
    isDefault: template?.isDefault || false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const url = template ? `/api/templates/${template.id}` : '/api/templates';
      const method = template ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        setOpen(false);
        resetForm();
        onSuccess?.();
      } else {
        alert(data.error || 'An error occurred');
      }
    } catch (error) {
      console.error('Error saving template:', error);
      alert('Failed to save template');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      subject: '',
      body: '',
      isDefault: false,
    });
  };

  const insertVariable = (variable: string) => {
    const textarea = document.querySelector('textarea[name="body"]') as HTMLTextAreaElement;
    if (textarea) {
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const currentBody = formData.body;
      const newBody = currentBody.substring(0, start) + variable + currentBody.substring(end);
      setFormData(prev => ({ ...prev, body: newBody }));
      
      // Restore cursor position
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + variable.length;
        textarea.focus();
      }, 0);
    }
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>{trigger}</SheetTrigger>
      <SheetContent className="sm:max-w-4xl overflow-y-auto p-6">
        <SheetHeader>
          <SheetTitle>{template ? 'Edit Template' : 'Create Email Template'}</SheetTitle>
          <SheetDescription>
            {template ? 'Update the template details below.' : 'Create a new email template for invoices.'}
          </SheetDescription>
        </SheetHeader>

        <div className="grid grid-cols-3 gap-6 mt-6">
          {/* Form */}
          <div className="col-span-2">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Template Name *</Label>
                <Input
                  id="name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Professional Invoice Template"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="subject">Email Subject *</Label>
                <Input
                  id="subject"
                  type="text"
                  value={formData.subject}
                  onChange={(e) => setFormData(prev => ({ ...prev, subject: e.target.value }))}
                  placeholder="Invoice {{invoiceNumber}} - Due {{dueDate}}"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="body">Email Body *</Label>
                <Textarea
                  id="body"
                  name="body"
                  value={formData.body}
                  onChange={(e) => setFormData(prev => ({ ...prev, body: e.target.value }))}
                  placeholder="Dear {{clientName}},&#10;&#10;Please find attached invoice {{invoiceNumber}}..."
                  rows={12}
                  required
                />
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="isDefault"
                  checked={formData.isDefault}
                  onCheckedChange={(checked) => 
                    setFormData(prev => ({ ...prev, isDefault: checked as boolean }))
                  }
                />
                <Label htmlFor="isDefault">Set as default template</Label>
              </div>

              <div className="flex gap-3 pt-6 border-t">
                <Button type="submit" disabled={loading} className="flex-1">
                  {loading ? 'Saving...' : template ? 'Update Template' : 'Create Template'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                  disabled={loading}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </div>

          {/* Variables Panel */}
          <div className="col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="text-sm flex items-center gap-2">
                  <Info className="w-4 h-4" />
                  Available Variables
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-xs text-muted-foreground">
                  Click to insert variables into your template
                </p>
                {availableVariables.map((variable) => (
                  <div key={variable.name}>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="w-full justify-start text-xs"
                      onClick={() => insertVariable(variable.name)}
                    >
                      <Badge variant="secondary" className="mr-2 text-xs">
                        {variable.name}
                      </Badge>
                    </Button>
                    <p className="text-xs text-muted-foreground mt-1">
                      {variable.description}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}