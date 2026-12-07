import axiosClient from '../api/Axios';

export const getAllBirthCertificates = async () => {
  const { data } = await axiosClient.get('/birth-certificates');
  return data;
};

export const getBirthCertificateById = async (id) => {
  const { data } = await axiosClient.get(`/birth-certificates/${id}`);
  return data;
};

export const createBirthCertificate = async (certificateData) => {
  const { data } = await axiosClient.post('/birth-certificates', certificateData);
  return data;
};

export const deleteBirthCertificate = async (id) => {
  const { data } = await axiosClient.delete(`/birth-certificates/${id}`);
  return data;
};

// Upload the PDF (Multipart Form Data)
export const uploadBirthCertificateDocument = async (id, file) => {
  const formData = new FormData();
  formData.append('file', file);

  const { data } = await axiosClient.post(`/birth-certificates/${id}/upload`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return data;
};

// Obtain the signed URL to view the PDF
export const getBirthCertificateDocumentUrl = async (id) => {
  const { data } = await axiosClient.get(`/birth-certificates/${id}/document-url`);
  return data; // Returns { documentUrl: "https://..." }
};
