
import React, { useState, useRef } from 'react';
import { IssueCategory, AIAnalysisResult } from '../types';
import { analyzeCivicIssue } from '../services/geminiService';
import { Icons } from '../constants';

interface ReportModalProps {
  onClose: () => void;
  onSubmit: (data: any) => void;
}

const ReportModal: React.FC<ReportModalProps> = ({ onClose, onSubmit }) => {
  const [step, setStep] = useState(1);
  const [image, setImage] = useState<string | null>(null);
  const [category, setCategory] = useState<IssueCategory>(IssueCategory.WASTE);
  const [description, setDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState<AIAnalysisResult | null>(null);
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setStep(2);
        // Automatically capture location if possible
        navigator.geolocation.getCurrentPosition((pos) => {
          setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalysis = async () => {
    if (!image) return;
    setIsAnalyzing(true);
    try {
      const result = await analyzeCivicIssue(image, description);
      setAnalysis(result);
      if (result.isValid) {
        setCategory(result.suggestedCategory);
        setStep(3);
      } else {
        alert("Image analysis indicates this might not be a valid civic issue. Please try again.");
      }
    } catch (err) {
      setStep(3); // Proceed anyway on error
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = () => {
    onSubmit({
      title: analysis?.summary || "Reported Issue",
      description,
      category,
      priority: analysis?.severity || "Medium",
      location: location || { lat: 0, lng: 0 },
      image
    });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-200">
        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800">Report Civic Issue</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600">✕</button>
        </div>

        <div className="p-6">
          {step === 1 && (
            <div className="text-center py-10">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="w-24 h-24 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4 cursor-pointer hover:bg-emerald-100 transition-colors"
              >
                <Icons.Camera />
              </div>
              <h3 className="text-lg font-semibold mb-2">Capture a Photo</h3>
              <p className="text-slate-500 mb-6 max-w-xs mx-auto text-sm">Upload a photo of the issue (garbage, pothole, leak, etc.) to help us understand.</p>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleImageUpload} 
                className="hidden" 
                accept="image/*" 
                capture="environment"
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-3 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 transition-colors"
              >
                Select Photo
              </button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="aspect-video rounded-xl overflow-hidden bg-slate-100 border border-slate-200">
                <img src={image!} alt="Preview" className="w-full h-full object-cover" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">Brief Description</label>
                <textarea 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe what you see..."
                  className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 outline-none"
                  rows={3}
                />
              </div>
              <button 
                disabled={isAnalyzing}
                onClick={handleAnalysis}
                className="w-full py-3 bg-emerald-500 text-white rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-emerald-600 disabled:opacity-70"
              >
                {isAnalyzing ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Analyzing with AI...
                  </>
                ) : (
                  "Identify Issue & Proceed"
                )}
              </button>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="bg-emerald-50 p-4 rounded-xl flex gap-3 border border-emerald-100">
                <div className="w-8 h-8 bg-emerald-500 rounded-full flex items-center justify-center text-white shrink-0">
                  <Icons.Check />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-emerald-800">AI Analysis Ready</h4>
                  <p className="text-xs text-emerald-600">{analysis?.summary}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">CATEGORY</label>
                  <select 
                    value={category}
                    onChange={(e) => setCategory(e.target.value as IssueCategory)}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm"
                  >
                    {Object.values(IssueCategory).map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">PRIORITY</label>
                  <div className={`px-3 py-2 rounded-lg text-sm font-bold ${
                    analysis?.severity === 'Critical' ? 'bg-red-50 text-red-600' : 'bg-slate-50 text-slate-600'
                  }`}>
                    {analysis?.severity || 'Medium'}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">LOCATION CAPTURED</label>
                <div className="text-xs text-slate-600 flex items-center gap-2 bg-slate-50 p-2 rounded-lg">
                  <Icons.Map />
                  {location ? `${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}` : 'Waiting for GPS...'}
                </div>
              </div>

              <button 
                onClick={handleSubmit}
                className="w-full py-3 bg-emerald-500 text-white rounded-xl font-bold hover:bg-emerald-600 mt-4"
              >
                Submit Report
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportModal;
