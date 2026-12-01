import React, { useState } from 'react';
import axios from 'axios';
import { Modal, Input, Select, Textarea, Button } from '@/components/ui';
import { resourceApi } from '../services/resourceApi';
import { useSubmitResource } from '../hooks/useResources';
import {
  RESOURCE_CATEGORIES,
  type ResourceAccessLevel,
  type ResourceCategory,
  type ResourceSharingRights,
  type ResourceSourceType,
} from '@/types/resource.types';
import { AlertCircle, CheckCircle2, FileUp } from 'lucide-react';

interface SubmitResourceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SubmitResourceModal: React.FC<SubmitResourceModalProps> = ({ isOpen, onClose }) => {
  const submitMutation = useSubmitResource();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [course, setCourse] = useState('');
  const [semester, setSemester] = useState('');
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState<ResourceCategory>('original notes');
  const [accessLevel, setAccessLevel] = useState<ResourceAccessLevel>('free');
  const [sourceType, setSourceType] = useState<ResourceSourceType>('link');
  const [externalUrl, setExternalUrl] = useState('');
  const [uploadedPdf, setUploadedPdf] = useState<{
    storagePublicId: string;
    storageUrl: string;
    fileName: string;
    fileSizeBytes: number;
  } | null>(null);
  const [isUploadingPdf, setIsUploadingPdf] = useState(false);
  const [attribution, setAttribution] = useState('');
  const [sharingRights, setSharingRights] = useState<ResourceSharingRights>('original_author');
  const [copyrightConfirmed, setCopyrightConfirmed] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    setIsUploadingPdf(true);

    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await resourceApi.uploadPdf(formData);
      if (res.data) {
        setUploadedPdf(res.data);
      }
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setErrorMsg(err.response.data.message);
      } else {
        setErrorMsg('PDF upload failed validation. Ensure file is a valid PDF under 10MB.');
      }
    } finally {
      setIsUploadingPdf(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!copyrightConfirmed) {
      setErrorMsg('Confirm originality / authorized sharing rights before submitting.');
      return;
    }

    try {
      await submitMutation.mutateAsync({
        title,
        description,
        course,
        semester: semester || undefined,
        subject,
        category,
        accessLevel,
        sourceType,
        storagePublicId: sourceType === 'pdf' ? uploadedPdf?.storagePublicId : undefined,
        storageUrl: sourceType === 'pdf' ? uploadedPdf?.storageUrl : undefined,
        fileName: sourceType === 'pdf' ? uploadedPdf?.fileName : undefined,
        fileSizeBytes: sourceType === 'pdf' ? uploadedPdf?.fileSizeBytes : undefined,
        externalUrl: sourceType === 'link' ? externalUrl.trim() : undefined,
        attribution,
        sharingRights,
        copyrightConfirmed: true,
      });

      setSuccessMsg('Submitted for campus moderation review!');
      setTimeout(() => {
        onClose();
        setSuccessMsg(null);
      }, 1400);
    } catch (err: unknown) {
      if (axios.isAxiosError(err) && err.response?.data?.message) {
        setErrorMsg(err.response.data.message);
      } else {
        setErrorMsg('Could not submit resource. Please check all required fields.');
      }
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Submit Academic Resource" maxWidth="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        {errorMsg && (
          <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}
        {successMsg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <Input
          label="Resource Title *"
          required
          placeholder="e.g. CS301 Graph Algorithms Revision Sheet"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <Textarea
          label="Description *"
          required
          rows={2}
          placeholder="What topics does this cover and how should juniors use it?"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Input
            label="Course / Code *"
            required
            placeholder="e.g. CS301"
            value={course}
            onChange={(e) => setCourse(e.target.value)}
          />
          <Input
            label="Subject *"
            required
            placeholder="e.g. Data Structures"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
          />
          <Input
            label="Semester"
            placeholder="e.g. 3rd Sem"
            value={semester}
            onChange={(e) => setSemester(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Select
            label="Category *"
            value={category}
            onChange={(e) => setCategory(e.target.value as ResourceCategory)}
            options={RESOURCE_CATEGORIES.map((c) => ({ value: c, label: c }))}
          />
          <Select
            label="Access Level *"
            value={accessLevel}
            onChange={(e) => setAccessLevel(e.target.value as ResourceAccessLevel)}
            options={[
              { value: 'free', label: 'Campus Free (Open to same-campus students)' },
              { value: 'plus', label: 'Campus Plus (Curated — entitlement gated)' },
            ]}
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setSourceType('link')}
            className={`py-2 px-3 rounded-xl text-xs font-semibold border ${
              sourceType === 'link'
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-slate-700 border-slate-300'
            }`}
          >
            Authorized HTTPS Link
          </button>
          <button
            type="button"
            onClick={() => setSourceType('pdf')}
            className={`py-2 px-3 rounded-xl text-xs font-semibold border ${
              sourceType === 'pdf'
                ? 'bg-indigo-600 text-white border-indigo-600'
                : 'bg-white text-slate-700 border-slate-300'
            }`}
          >
            Upload Validated PDF (≤10MB)
          </button>
        </div>

        {sourceType === 'link' ? (
          <Input
            label="Public HTTPS URL *"
            type="url"
            required
            placeholder="https://github.com/..."
            value={externalUrl}
            onChange={(e) => setExternalUrl(e.target.value)}
          />
        ) : (
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
            <label className="font-semibold text-slate-700 flex items-center gap-1.5">
              <FileUp className="w-4 h-4 text-indigo-600" />
              <span>Attach Original PDF Document *</span>
            </label>
            <input
              type="file"
              accept="application/pdf,.pdf"
              onChange={handleFileChange}
              className="block w-full text-xs text-slate-600"
            />
            {isUploadingPdf && <p className="text-indigo-600">Validating &amp; encrypting PDF...</p>}
            {uploadedPdf && (
              <p className="text-emerald-700 font-semibold">
                Attached cleanly: {uploadedPdf.fileName} (
                {Math.round(uploadedPdf.fileSizeBytes / 1024)} KB)
              </p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Input
            label="Author / Attribution *"
            required
            placeholder="e.g. Self-authored by Batch 2025 Senior"
            value={attribution}
            onChange={(e) => setAttribution(e.target.value)}
          />
          <Select
            label="Sharing Rights *"
            value={sharingRights}
            onChange={(e) => setSharingRights(e.target.value as ResourceSharingRights)}
            options={[
              { value: 'original_author', label: 'Original author / personal notes' },
              { value: 'cc_open', label: 'Open Creative Commons / public license' },
              { value: 'institutional_permitted', label: 'Authorized faculty / open reference' },
            ]}
          />
        </div>

        <label className="flex items-start gap-2.5 text-xs text-slate-700 p-3 rounded-xl bg-amber-50/70 border border-amber-200 cursor-pointer">
          <input
            type="checkbox"
            checked={copyrightConfirmed}
            onChange={(e) => setCopyrightConfirmed(e.target.checked)}
            className="mt-0.5 rounded border-slate-300 text-indigo-600"
          />
          <span>
            <strong>Copyright &amp; Integrity Pledge:</strong> I confirm this is not a pirated
            textbook scan, confidential exam paper, or unauthorized copyrighted material.
          </span>
        </label>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            isLoading={submitMutation.isPending || isUploadingPdf}
          >
            Submit for Review
          </Button>
        </div>
      </form>
    </Modal>
  );
};

