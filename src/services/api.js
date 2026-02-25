import axios from 'axios';

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_URL,
});

export const processFiles = async (excelFile, pdfFile) => {
  const formData = new FormData();
  formData.append('excel_file', excelFile);
  formData.append('pdf_file', pdfFile);

  console.log('API Request: Sending files to /api/jobs', {
    excelFileName: excelFile.name,
    pdfFileName: pdfFile.name,
  });

  try {
    const response = await api.post('/api/jobs', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      }
    });

    console.log('API Response: Received data from /api/jobs', response.data);
    return response.data;
  } catch (error) {
    console.error('API Error: Failed to process files', error);
    throw error;
  }
};

export const getJobStatus = async (jobId) => {
  try {
    const response = await api.get(`/api/jobs/${jobId}`);
    return response.data;
  } catch (error) {
    console.error(`API Error: Failed to get status for job ${jobId}`, error);
    throw error;
  }
};

export default api;
