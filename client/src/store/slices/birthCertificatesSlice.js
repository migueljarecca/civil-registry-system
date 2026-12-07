import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import {
  getAllBirthCertificates,
  getBirthCertificateById,
  createBirthCertificate,
  deleteBirthCertificate,
  uploadBirthCertificateDocument,
  getBirthCertificateDocumentUrl,
} from '../../services/birthCertificateService';

const extractErrorMessage = (error) => {
  if (!error.response) return 'No se pudo conectar con el servidor';
  const { data } = error.response;
  return data.errorMessage || data.message || 'Ocurrió un error';
};

const extractErrorPayload = (error) => {
  if (!error.response) return { message: 'No se pudo conectar con el servidor' };
  const { status, data } = error.response;
  if (status === 400 && data.errors) {
    return { message: data.errorMessage || 'Validación fallida', errors: data.errors };
  }
  return { message: data.errorMessage || data.message || 'Ocurrió un error' };
};

// Thunks
export const fetchAllCertificates = createAsyncThunk(
  'birthCertificates/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      return await getAllBirthCertificates();
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error));
    }
  },
);

export const fetchCertificateById = createAsyncThunk(
  'birthCertificates/fetchById',
  async (id, { rejectWithValue }) => {
    try {
      return await getBirthCertificateById(id);
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error));
    }
  },
);

export const createCertificateThunk = createAsyncThunk(
  'birthCertificates/create',
  async (certificateData, { rejectWithValue }) => {
    try {
      return await createBirthCertificate(certificateData);
    } catch (error) {
      return rejectWithValue(extractErrorPayload(error));
    }
  },
);

export const deleteCertificateThunk = createAsyncThunk(
  'birthCertificates/delete',
  async (id, { rejectWithValue }) => {
    try {
      await deleteBirthCertificate(id);
      return id;
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error));
    }
  },
);

export const uploadDocumentThunk = createAsyncThunk(
  'birthCertificates/uploadDocument',
  async ({ id, file }, { rejectWithValue }) => {
    try {
      return await uploadBirthCertificateDocument(id, file);
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error));
    }
  },
);

export const fetchDocumentUrlThunk = createAsyncThunk(
  'birthCertificates/fetchDocumentUrl',
  async (id, { rejectWithValue }) => {
    try {
      return await getBirthCertificateDocumentUrl(id);
    } catch (error) {
      return rejectWithValue(extractErrorMessage(error));
    }
  },
);

const initialState = {
  certificates: [],
  currentCertificate: null,
  documentUrl: null, // Signed URL for viewing the PDF
  loading: false,
  error: null,
  fieldErrors: null,
};

const birthCertificatesSlice = createSlice({
  name: 'birthCertificates',
  initialState,
  reducers: {
    clearCertificatesError: (state) => {
      state.error = null;
      state.fieldErrors = null;
    },
    clearFieldError: (state, action) => {
      if (state.fieldErrors) {
        state.fieldErrors = state.fieldErrors.filter((e) => e.field !== action.payload);
      }
    },
    clearCurrentCertificate: (state) => {
      state.currentCertificate = null;
      state.documentUrl = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchAll
      .addCase(fetchAllCertificates.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllCertificates.fulfilled, (state, action) => {
        state.loading = false;
        state.certificates = action.payload;
      })
      .addCase(fetchAllCertificates.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // fetchById
      .addCase(fetchCertificateById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCertificateById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentCertificate = action.payload;
      })
      .addCase(fetchCertificateById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // create
      .addCase(createCertificateThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.fieldErrors = null;
      })
      .addCase(createCertificateThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.certificates.push(action.payload);
      })
      .addCase(createCertificateThunk.rejected, (state, action) => {
        state.loading = false;
        if (action.payload?.errors) {
          state.fieldErrors = action.payload.errors;
          state.error = null;
        } else {
          state.error = action.payload?.message || 'Error al crear el acta';
          state.fieldErrors = null;
        }
      })

      // delete
      .addCase(deleteCertificateThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteCertificateThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.certificates = state.certificates.filter((c) => c.id !== action.payload);
      })
      .addCase(deleteCertificateThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // uploadDocument
      .addCase(uploadDocumentThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(uploadDocumentThunk.fulfilled, (state) => {
        state.loading = false;
        // Note: The backend returns a ResponseDto, not the updated record..
        // The component that calls this should perform `fetchCertificateById(id)` again.
        // to view the new scannedDocumentPath.
      })
      .addCase(uploadDocumentThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })

      // fetchDocumentUrl
      .addCase(fetchDocumentUrlThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.documentUrl = null;
      })
      .addCase(fetchDocumentUrlThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.documentUrl = action.payload.documentUrl;
      })
      .addCase(fetchDocumentUrlThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearCertificatesError, clearFieldError, clearCurrentCertificate } =
  birthCertificatesSlice.actions;

export default birthCertificatesSlice.reducer;
