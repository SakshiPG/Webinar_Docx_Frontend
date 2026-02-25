import React, { useState, useEffect, useCallback } from 'react';
import FileUploadCard from '../components/FileUploadCard';
import Button from '../components/Button';
import ResultDisplay from '../components/ResultDisplay';
import { processFiles, getJobStatus } from '../services/api';

// Icons
const ExcelIcon = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
);

const PdfIcon = ({ className }) => (
  <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" /></svg>
);

const Home = () => {
  const [currentStep, setCurrentStep] = useState(1);
  const [excelFile, setExcelFile] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [jobId, setJobId] = useState(null);
  const [progress, setProgress] = useState(0);
  const [logs, setLogs] = useState([]);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Poll for job status
  useEffect(() => {
    let intervalId;

    if (currentStep === 2 && jobId) {
      intervalId = setInterval(async () => {
        try {
          const statusData = await getJobStatus(jobId);
          console.log('Job Status:', statusData);
          
          setProgress(statusData.progress || 0);
          if (statusData.logs) {
            setLogs(statusData.logs);
          }

          if (statusData.status === 'completed') {
            setResult(statusData.result);
            setCurrentStep(3);
            clearInterval(intervalId);
          } else if (statusData.status === 'failed') {
            setError(statusData.error || 'Job failed');
            setIsProcessing(false);
            clearInterval(intervalId);
          }
        } catch (err) {
          console.error('Polling error:', err);
          // Don't stop polling immediately on one error, but maybe log it
        }
      }, 1000);
    }

    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [currentStep, jobId]);

  const onDropExcel = useCallback(acceptedFiles => {
    if (acceptedFiles.length > 0) {
      setExcelFile(acceptedFiles[0]);
      setError(null);
    }
  }, []);

  const onDropPdf = useCallback(acceptedFiles => {
    if (acceptedFiles.length > 0) {
      setPdfFile(acceptedFiles[0]);
      setError(null);
    }
  }, []);

  const startProcessing = async () => {
    if (!excelFile || !pdfFile) {
      setError('Please select both an Excel file and a PDF file.');
      return;
    }

    setIsProcessing(true);
    setError(null);
    setLogs([]);
    setProgress(0);

    try {
      const data = await processFiles(excelFile, pdfFile);
      setJobId(data.job_id);
      setCurrentStep(2);
    } catch (err) {
      console.error('Error starting job:', err);
      setError(err.response?.data?.detail || 'Failed to start processing.');
      setIsProcessing(false);
    }
  };

  const handleStartOver = () => {
    setExcelFile(null);
    setPdfFile(null);
    setJobId(null);
    setProgress(0);
    setLogs([]);
    setResult(null);
    setError(null);
    setIsProcessing(false);
    setCurrentStep(1);
  };

  return (
    <div className="min-h-screen aurora-bg py-12 px-4 sm:px-6 lg:px-8 font-sans transition-colors duration-500">
      <div className="max-w-5xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-extrabold text-white tracking-tight drop-shadow-md mb-4">
            Document Automation
          </h1>
          <p className="text-xl text-white/90 max-w-2xl mx-auto drop-shadow-sm">
            Upload your Excel data and PDF template to automatically generate parsed content.
          </p>
        </div>

        {/* Main Card */}
        <div className="bg-white/95 backdrop-blur-sm rounded-3xl shadow-2xl border border-white/50 overflow-hidden">
          
          {/* Stepper Header */}
          <div className="bg-gray-50/50 border-b border-gray-100 px-8 py-4">
             <div className="flex justify-between items-center max-w-2xl mx-auto">
                {[1, 2, 3].map((step) => (
                  <div key={step} className="flex flex-col items-center relative z-10">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg transition-all duration-300 ${
                      currentStep >= step 
                        ? 'bg-blue-600 text-white shadow-lg scale-110' 
                        : 'bg-gray-200 text-gray-500'
                    }`}>
                      {step}
                    </div>
                    <span className={`mt-2 text-xs font-semibold uppercase tracking-wider ${
                      currentStep >= step ? 'text-blue-600' : 'text-gray-400'
                    }`}>
                      {step === 1 ? 'Upload' : step === 2 ? 'Process' : 'Results'}
                    </span>
                  </div>
                ))}
                {/* Progress Line */}
                <div className="absolute top-10 left-0 w-full h-1 bg-gray-200 -z-0 hidden md:block max-w-2xl mx-auto right-0 translate-y-4"></div>
             </div>
          </div>

          <div className="p-8 sm:p-12 min-h-[500px] flex flex-col">
            
            {/* Step 1: Upload */}
            {currentStep === 1 && (
              <div className="space-y-8 animate-fadeIn">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <FileUploadCard
                    title="Excel Data"
                    accept={{
                      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'],
                      'application/vnd.ms-excel': ['.xls']
                    }}
                    onDrop={onDropExcel}
                    file={excelFile}
                    icon={ExcelIcon}
                    iconColorClass="text-green-600"
                  />
                  
                  <FileUploadCard
                    title="PDF Template"
                    accept={{
                      'application/pdf': ['.pdf']
                    }}
                    onDrop={onDropPdf}
                    file={pdfFile}
                    icon={PdfIcon}
                    iconColorClass="text-red-600"
                  />
                </div>

                {error && (
                  <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md">
                    <div className="flex">
                      <div className="flex-shrink-0">
                        <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                        </svg>
                      </div>
                      <div className="ml-3">
                        <p className="text-sm text-red-700">{error}</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex justify-center pt-4">
                  <Button 
                    onClick={startProcessing} 
                    disabled={!excelFile || !pdfFile || isProcessing}
                    className="w-full md:w-auto min-w-[200px] text-lg py-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all"
                  >
                    {isProcessing ? 'Starting...' : 'Start Processing'}
                  </Button>
                </div>
              </div>
            )}

            {/* Step 2: Processing */}
            {currentStep === 2 && (
              <div className="flex flex-col items-center justify-center space-y-8 animate-fadeIn w-full max-w-3xl mx-auto flex-grow">
                
                <div className="w-full space-y-4">
                   <div className="flex justify-between items-end mb-2">
                      <span className="text-lg font-semibold text-gray-700">Processing Files...</span>
                      <span className="text-2xl font-bold text-blue-600">{Math.round(progress)}%</span>
                   </div>
                   <div className="w-full bg-gray-100 rounded-full h-4 overflow-hidden shadow-inner">
                      <div 
                        className="bg-blue-600 h-4 rounded-full transition-all duration-500 ease-out relative overflow-hidden" 
                        style={{ width: `${progress}%` }}
                      >
                         <div className="absolute inset-0 bg-white/30 w-full h-full animate-pulse"></div>
                      </div>
                   </div>
                </div>

                <div className="w-full bg-gray-900 rounded-xl p-6 shadow-inner font-mono text-sm h-64 overflow-y-auto border border-gray-700">
                  <div className="space-y-2">
                    {logs.length === 0 ? (
                      <div className="text-gray-500 italic">Waiting for logs...</div>
                    ) : (
                      logs.map((log, index) => (
                        <div key={index} className="text-green-400 border-l-2 border-green-700 pl-2">
                          <span className="opacity-50 mr-2">[{new Date().toLocaleTimeString()}]</span>
                          {log}
                        </div>
                      ))
                    )}
                    <div className="animate-pulse text-blue-400 mt-2">_</div>
                  </div>
                </div>

                {error && (
                   <div className="text-red-500 font-medium text-center bg-red-50 p-4 rounded-lg w-full">
                     Processing Error: {error}
                     <div className="mt-2">
                        <button onClick={() => setCurrentStep(1)} className="text-sm underline hover:text-red-700">Go back</button>
                     </div>
                   </div>
                )}
              </div>
            )}

            {/* Step 3: Results */}
            {currentStep === 3 && result && (
              <div className="animate-fadeIn space-y-6">
                 <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-gray-800">Processing Complete!</h2>
                    <Button onClick={handleStartOver} variant="secondary">
                       Start Over
                    </Button>
                 </div>
                 
                 <ResultDisplay result={result} />
              </div>
            )}

          </div>
        </div>
        
        {/* Footer */}
        <div className="mt-8 text-center text-white/60 text-sm">
          &copy; {new Date().getFullYear()} Webinar Automation Tool
        </div>

      </div>
    </div>
  );
};

export default Home;
