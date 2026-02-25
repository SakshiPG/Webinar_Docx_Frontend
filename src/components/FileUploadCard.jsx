import React from 'react';
import { useDropzone } from 'react-dropzone';

const FileUploadCard = ({ title, accept, onDrop, file, icon: Icon, iconColorClass }) => {
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxFiles: 1
  });

  return (
    <div 
      {...getRootProps()} 
      className={`relative flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-xl cursor-pointer transition-all duration-200 bg-white
        ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'}
      `}
    >
      <input {...getInputProps()} />
      <div className={`w-16 h-16 mb-4 rounded-full flex items-center justify-center bg-gray-100 ${iconColorClass}`}>
        <Icon className="w-8 h-8" />
      </div>
      <h3 className="text-lg font-medium text-gray-900 mb-1">{title}</h3>
      
      {file ? (
        <div className="mt-2 flex items-center text-sm text-green-700 font-medium bg-green-50 px-3 py-1.5 rounded-full border border-green-200">
          <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
          <span className="truncate max-w-[200px]">{file.name}</span>
        </div>
      ) : (
        <p className="text-sm text-gray-500 text-center mt-2">
          <span className="font-semibold text-blue-600">Click to upload</span> or drag and drop
        </p>
      )}
    </div>
  );
};

export default FileUploadCard;
