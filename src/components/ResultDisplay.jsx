import React from 'react';
import { API_URL } from '../services/api';

const ResultDisplay = ({ result }) => {
  if (!result) return null;

  // Attempt to find the text URL from a few possible field names
  const textUrl = result.parsed_md_url || result.text_url || result.txt_url;

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mt-8">
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
        <h2 className="text-xl font-semibold text-gray-800">Processing Result</h2>
        <div className="flex space-x-2">
          {textUrl && (
            <a
              href={`${API_URL}${textUrl}`}
              download
              className="inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              <svg className="w-4 h-4 mr-2 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download Parsed Text
            </a>
          )}
        </div>
      </div>
      
      <div className="p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Generated Files</h3>
        {result.files && result.files.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
            {result.files.map((file, idx) => {
              const displayName = file.name ? file.name.replace(/\.docx$/i, '') : `Template ${idx + 1}`;
              return (
                <div key={idx} className="border border-gray-200 rounded-lg p-4 flex flex-col justify-between bg-white shadow-sm hover:shadow-md transition-shadow">
                  <h4 className="font-medium text-gray-800 mb-4 truncate" title={displayName}>
                    {displayName}
                  </h4>
                  <div className="flex space-x-2 mt-auto">
                    {file.docx_url && (
                      <a
                        href={`${API_URL}${file.docx_url}`}
                        download
                        className="flex-1 inline-flex justify-center items-center px-3 py-1.5 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      >
                        DOCX
                      </a>
                    )}
                    {file.pdf_url && (
                      <a
                        href={`${API_URL}${file.pdf_url}`}
                        download
                        className="flex-1 inline-flex justify-center items-center px-3 py-1.5 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                      >
                        PDF
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-gray-500 italic mb-8">No generated files available.</p>
        )}
        
        <details className="group border border-gray-200 rounded-lg overflow-hidden">
          <summary className="flex justify-between items-center font-medium cursor-pointer list-none p-4 bg-gray-50 hover:bg-gray-100 transition-colors">
            <span className="text-gray-700">View AI Extraction Data</span>
            <span className="transition group-open:rotate-180">
              <svg fill="none" height="24" shapeRendering="geometricPrecision" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" viewBox="0 0 24 24" width="24"><path d="M6 9l6 6 6-6"></path></svg>
            </span>
          </summary>
          <div className="p-4 bg-gray-900 overflow-auto max-h-[400px]">
            <pre className="text-green-400 font-mono text-sm whitespace-pre-wrap">
              {JSON.stringify(result.extracted_data, null, 2)}
            </pre>
          </div>
        </details>
      </div>
    </div>
  );
};

export default ResultDisplay;
