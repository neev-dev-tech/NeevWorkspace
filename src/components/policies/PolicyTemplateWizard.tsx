'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface PolicyTemplateData {
  name: string;
  description: string;
  category: string;
  framework: string;
  sections: string[];
  templateContent: string;
  version: string;
}

interface PolicyTemplateWizardProps {
  onComplete?: (template: PolicyTemplateData) => void;
  onCancel?: () => void;
  initialData?: Partial<PolicyTemplateData>;
}

const FRAMEWORKS = ['ISO_27001', 'SOC2_CC6', 'PCI_DSS', 'HIPAA', 'GDPR'];
const CATEGORIES = ['Security', 'Privacy', 'Compliance', 'Operational', 'HR', 'Financial'];

export function PolicyTemplateWizard({
  onComplete,
  onCancel,
  initialData,
}: PolicyTemplateWizardProps) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<PolicyTemplateData>({
    name: initialData?.name || '',
    description: initialData?.description || '',
    category: initialData?.category || '',
    framework: initialData?.framework || '',
    sections: initialData?.sections || [],
    templateContent: initialData?.templateContent || '',
    version: initialData?.version || '1.0',
  });
  const [newSection, setNewSection] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateStep = (stepNum: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (stepNum === 1) {
      if (!formData.name.trim()) newErrors.name = 'Policy name is required';
      if (!formData.description.trim()) newErrors.description = 'Description is required';
    }
    if (stepNum === 2) {
      if (!formData.category) newErrors.category = 'Category is required';
      if (!formData.framework) newErrors.framework = 'Framework is required';
    }
    if (stepNum === 3) {
      if (formData.sections.length === 0) newErrors.sections = 'At least one section is required';
    }
    if (stepNum === 4) {
      if (!formData.templateContent.trim()) newErrors.templateContent = 'Template content is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(step + 1);
    }
  };

  const handlePrevious = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleAddSection = () => {
    if (newSection.trim()) {
      setFormData({
        ...formData,
        sections: [...formData.sections, newSection],
      });
      setNewSection('');
    }
  };

  const handleRemoveSection = (index: number) => {
    setFormData({
      ...formData,
      sections: formData.sections.filter((_, i) => i !== index),
    });
  };

  const handleSubmit = () => {
    if (validateStep(4)) {
      onComplete?.(formData);
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-6 bg-white rounded-lg shadow">
      {/* Progress Bar */}
      <div className="mb-8">
        <div className="flex justify-between mb-2">
          {[1, 2, 3, 4].map((num) => (
            <div
              key={num}
              className={`flex items-center justify-center w-10 h-10 rounded-full font-bold ${
                step >= num
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-600'
              }`}
            >
              {num}
            </div>
          ))}
        </div>
        <div className="w-full bg-gray-200 h-2 rounded">
          <div
            className="bg-blue-600 h-2 rounded transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>
      </div>

      {/* Step 1: Basic Information */}
      {step === 1 && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Basic Information</h2>
          <div>
            <label className="block text-sm font-medium mb-1">Policy Name *</label>
            <Input
              type="text"
              placeholder="e.g., Information Security Policy"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className={errors.name ? 'border-red-500' : ''}
            />
            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Description *</label>
            <textarea
              placeholder="Describe the purpose and scope of this policy template..."
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              className={`w-full p-2 border rounded ${errors.description ? 'border-red-500' : 'border-gray-300'}`}
            />
            {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description}</p>}
          </div>
        </div>
      )}

      {/* Step 2: Category & Framework */}
      {step === 2 && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Category & Framework</h2>
          <div>
            <label className="block text-sm font-medium mb-2">Category *</label>
            <div className="grid grid-cols-2 gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setFormData({ ...formData, category: cat })}
                  className={`p-3 rounded border text-left font-medium transition ${
                    formData.category === cat
                      ? 'bg-blue-100 border-blue-600'
                      : 'bg-white border-gray-300 hover:border-gray-400'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
            {errors.category && <p className="text-red-500 text-sm mt-1">{errors.category}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Framework *</label>
            <div className="grid grid-cols-2 gap-2">
              {FRAMEWORKS.map((fw) => (
                <button
                  key={fw}
                  onClick={() => setFormData({ ...formData, framework: fw })}
                  className={`p-3 rounded border text-left font-medium transition ${
                    formData.framework === fw
                      ? 'bg-blue-100 border-blue-600'
                      : 'bg-white border-gray-300 hover:border-gray-400'
                  }`}
                >
                  {fw}
                </button>
              ))}
            </div>
            {errors.framework && <p className="text-red-500 text-sm mt-1">{errors.framework}</p>}
          </div>
        </div>
      )}

      {/* Step 3: Sections */}
      {step === 3 && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Policy Sections</h2>
          <p className="text-gray-600">Define the main sections of your policy template</p>
          <div className="flex gap-2">
            <Input
              type="text"
              placeholder="e.g., Objectives, Scope, Responsibilities"
              value={newSection}
              onChange={(e) => setNewSection(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleAddSection()}
            />
            <Button onClick={handleAddSection} variant="outline">
              Add
            </Button>
          </div>
          <div className="space-y-2">
            {formData.sections.length === 0 ? (
              <p className="text-gray-400 text-sm">No sections added yet</p>
            ) : (
              formData.sections.map((section, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded border"
                >
                  <span className="font-medium">{section}</span>
                  <button
                    onClick={() => handleRemoveSection(idx)}
                    className="text-red-600 hover:text-red-800 font-medium text-sm"
                  >
                    Remove
                  </button>
                </div>
              ))
            )}
          </div>
          {errors.sections && <p className="text-red-500 text-sm">{errors.sections}</p>}
        </div>
      )}

      {/* Step 4: Template Content */}
      {step === 4 && (
        <div className="space-y-4">
          <h2 className="text-xl font-bold">Template Content</h2>
          <div>
            <label className="block text-sm font-medium mb-1">Version</label>
            <Input
              type="text"
              value={formData.version}
              onChange={(e) => setFormData({ ...formData, version: e.target.value })}
              placeholder="e.g., 1.0"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Template Content *</label>
            <textarea
              placeholder="Enter your policy template content (Markdown or plain text)..."
              value={formData.templateContent}
              onChange={(e) => setFormData({ ...formData, templateContent: e.target.value })}
              rows={8}
              className={`w-full p-2 border rounded font-mono text-sm ${
                errors.templateContent ? 'border-red-500' : 'border-gray-300'
              }`}
            />
            {errors.templateContent && (
              <p className="text-red-500 text-sm mt-1">{errors.templateContent}</p>
            )}
            <p className="text-gray-500 text-xs mt-2">
              Tip: Use [SECTION_NAME] placeholders for dynamic sections
            </p>
          </div>
        </div>
      )}

      {/* Summary */}
      {step === 4 && (
        <div className="mt-6 p-4 bg-blue-50 rounded border border-blue-200">
          <h3 className="font-bold mb-2">Review Your Template</h3>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <span className="font-medium">Name:</span> {formData.name}
            </div>
            <div>
              <span className="font-medium">Framework:</span> {formData.framework}
            </div>
            <div>
              <span className="font-medium">Category:</span> {formData.category}
            </div>
            <div>
              <span className="font-medium">Version:</span> {formData.version}
            </div>
            <div className="col-span-2">
              <span className="font-medium">Sections:</span>
              <div className="flex flex-wrap gap-1 mt-1">
                {formData.sections.map((s) => (
                  <Badge key={s}>
                    {s}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Buttons */}
      <div className="flex justify-between mt-8 gap-4">
        <Button
          onClick={onCancel || handlePrevious}
          variant={step === 1 ? 'outline' : 'default'}
          disabled={step === 1}
        >
          {step === 1 ? 'Cancel' : 'Previous'}
        </Button>
        {step < 4 ? (
          <Button onClick={handleNext} variant="default">
            Next
          </Button>
        ) : (
          <Button onClick={handleSubmit} className="bg-green-600 hover:bg-green-700">
            Create Template
          </Button>
        )}
      </div>
    </div>
  );
}
