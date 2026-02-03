'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { PolicyTemplateWizard } from '@/components/policies/PolicyTemplateWizard';
import { PolicyTemplateLibrary } from '@/components/policies/PolicyTemplateLibrary';

interface PolicyTemplate {
  id: string;
  name: string;
  description?: string;
  category: string;
  framework: string;
  sections: string[];
  isPublished: boolean;
  version: string;
  createdAt: string;
  createdBy?: {
    id: string;
    email: string;
    fullName: string;
  };
}

interface PolicyTemplateData {
  name: string;
  description: string;
  category: string;
  framework: string;
  sections: string[];
  templateContent: string;
  version: string;
}

export function PolicyTemplateManagement() {
  const [templates, setTemplates] = useState<PolicyTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFramework, setSelectedFramework] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'library' | 'create' | 'manage'>('library');

  useEffect(() => {
    fetchTemplates();
  }, []);

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/policy-templates');
      if (!response.ok) throw new Error('Failed to fetch templates');
      const data = await response.json();
      setTemplates(data);
    } catch (error) {
      console.error('Error fetching templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTemplate = async (templateData: PolicyTemplateData) => {
    try {
      const response = await fetch('/api/policy-templates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(templateData),
      });

      if (!response.ok) throw new Error('Failed to create template');
      const newTemplate = await response.json();
      setTemplates([newTemplate, ...templates]);
      setIsWizardOpen(false);
      setActiveTab('manage');
    } catch (error) {
      console.error('Error creating template:', error);
    }
  };

  const handleDeleteTemplate = async (id: string) => {
    if (!confirm('Are you sure you want to delete this template?')) return;

    try {
      const response = await fetch(`/api/policy-templates/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) throw new Error('Failed to delete template');
      setTemplates(templates.filter((t) => t.id !== id));
    } catch (error) {
      console.error('Error deleting template:', error);
    }
  };

  const handlePublishTemplate = async (id: string) => {
    try {
      const response = await fetch(`/api/policy-templates/${id}/publish`, {
        method: 'PATCH',
      });

      if (!response.ok) throw new Error('Failed to publish template');
      const updated = await response.json();
      setTemplates(templates.map((t) => (t.id === id ? updated : t)));
    } catch (error) {
      console.error('Error publishing template:', error);
    }
  };

  const handleDuplicateTemplate = async (template: PolicyTemplate) => {
    try {
      const response = await fetch(`/api/policy-templates/${template.id}/duplicate`, {
        method: 'POST',
      });

      if (!response.ok) throw new Error('Failed to duplicate template');
      const duplicated = await response.json();
      setTemplates([duplicated, ...templates]);
    } catch (error) {
      console.error('Error duplicating template:', error);
    }
  };

  const filteredTemplates = templates.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFramework = selectedFramework === 'all' || t.framework === selectedFramework;
    const matchesCategory = selectedCategory === 'all' || t.category === selectedCategory;
    return matchesSearch && matchesFramework && matchesCategory;
  });

  const publishedCount = templates.filter((t) => t.isPublished).length;
  const draftCount = templates.filter((t) => !t.isPublished).length;

  return (
    <div className="w-full max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold">Policy Templates</h1>
          <p className="text-gray-600">Manage and organize your policy templates</p>
        </div>
        <Button
          onClick={() => setIsWizardOpen(true)}
          className="bg-blue-600 hover:bg-blue-700"
        >
          + New Template
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="p-4 bg-white rounded-lg border">
          <p className="text-gray-600 text-sm">Total Templates</p>
          <p className="text-3xl font-bold">{templates.length}</p>
        </div>
        <div className="p-4 bg-white rounded-lg border">
          <p className="text-gray-600 text-sm">Published</p>
          <p className="text-3xl font-bold text-green-600">{publishedCount}</p>
        </div>
        <div className="p-4 bg-white rounded-lg border">
          <p className="text-gray-600 text-sm">Drafts</p>
          <p className="text-3xl font-bold text-yellow-600">{draftCount}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b">
        {['library', 'manage', 'create'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab as 'library' | 'manage' | 'create')}
            className={`px-4 py-2 font-medium border-b-2 transition ${
              activeTab === tab
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            {tab === 'library' && '📚 Library'}
            {tab === 'manage' && '📋 Manage'}
            {tab === 'create' && '✏️ Create New'}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'library' && (
        <PolicyTemplateLibrary
          organizationId="org-id"
          onSelectTemplate={() => {
            setActiveTab('manage');
          }}
        />
      )}

      {activeTab === 'create' && (
        <PolicyTemplateWizard
          onComplete={handleCreateTemplate}
          onCancel={() => setActiveTab('manage')}
        />
      )}

      {activeTab === 'manage' && (
        <div className="space-y-4">
          {/* Search & Filters */}
          <div className="space-y-4">
            <Input
              placeholder="Search templates..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="max-w-md"
            />

            <div className="flex gap-4">
              <select
                value={selectedFramework}
                onChange={(e) => setSelectedFramework(e.target.value)}
                className="px-3 py-2 border rounded"
              >
                <option value="all">All Frameworks</option>
                <option value="ISO_27001">ISO 27001</option>
                <option value="SOC2_CC6">SOC 2</option>
                <option value="PCI_DSS">PCI DSS</option>
                <option value="HIPAA">HIPAA</option>
                <option value="GDPR">GDPR</option>
              </select>

              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-3 py-2 border rounded"
              >
                <option value="all">All Categories</option>
                <option value="Security">Security</option>
                <option value="Privacy">Privacy</option>
                <option value="Compliance">Compliance</option>
                <option value="Operational">Operational</option>
                <option value="HR">HR</option>
                <option value="Financial">Financial</option>
              </select>
            </div>
          </div>

          {/* Templates List */}
          {loading ? (
            <div className="text-center py-8">
              <p className="text-gray-600">Loading templates...</p>
            </div>
          ) : filteredTemplates.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600">No templates found</p>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredTemplates.map((template) => (
                <div
                  key={template.id}
                  className="p-4 bg-white rounded-lg border hover:shadow-lg transition"
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-lg">{template.name}</h3>
                      <p className="text-gray-600 text-sm">{template.description}</p>
                    </div>
                    <div className="flex gap-2">
                      {template.isPublished ? (
                        <Badge className="bg-green-100 text-green-800">Published</Badge>
                      ) : (
                        <Badge className="bg-yellow-100 text-yellow-800">Draft</Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2 mb-3 flex-wrap">
                    <Badge>{template.framework}</Badge>
                    <Badge>{template.category}</Badge>
                    <Badge>v{template.version}</Badge>
                  </div>

                  <div className="flex gap-2">
                    {!template.isPublished && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handlePublishTemplate(template.id)}
                      >
                        Publish
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDuplicateTemplate(template)}
                    >
                      Duplicate
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="text-red-600"
                      onClick={() => handleDeleteTemplate(template.id)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Wizard Modal */}
      {isWizardOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-h-[90vh] overflow-y-auto">
            <PolicyTemplateWizard
              onComplete={handleCreateTemplate}
              onCancel={() => setIsWizardOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
