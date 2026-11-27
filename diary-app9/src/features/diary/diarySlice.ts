import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import {
  apiCreateDiary,
  apiDeleteDiary,
  apiGetDiaries,
  apiUpdateDiary,
  DiaryEntry,
  NewDiary,
} from "../../services/diaryApi";

type DiaryState = {
  entries: DiaryEntry[];
  loading: boolean; // mengambil data
  saving: boolean; // create / update sedang berjalan
  deleting: boolean; // delete sedang berjalan
  error: string | null;
};

const initialState: DiaryState = {
  entries: [],
  loading: false,
  saving: false,
  deleting: false,
  error: null,
};

export const fetchDiaries = createAsyncThunk(
  "diary/fetchDiaries",
  async (search?: string) => {
    return (await apiGetDiaries(search)) as DiaryEntry[];
  }
);

export const addDiary = createAsyncThunk(
  "diary/addDiary",
  async (data: NewDiary) => {
    return (await apiCreateDiary(data)) as DiaryEntry;
  }
);

export const editDiary = createAsyncThunk(
  "diary/editDiary",
  async ({ id, data }: { id: number; data: Partial<DiaryEntry> }) => {
    return (await apiUpdateDiary(id, data)) as DiaryEntry;
  }
);

export const removeDiary = createAsyncThunk(
  "diary/removeDiary",
  async (id: number) => {
    await apiDeleteDiary(id);
    return id;
  }
);

const diarySlice = createSlice({
  name: "diary",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // READ
      .addCase(fetchDiaries.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchDiaries.fulfilled, (state, action) => {
        state.loading = false;
        state.entries = action.payload;
      })
      .addCase(fetchDiaries.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Gagal mengambil diary";
      })
      // CREATE
      .addCase(addDiary.pending, (state) => {
        state.saving = true;
      })
      .addCase(addDiary.fulfilled, (state, action) => {
        state.saving = false;
        state.entries.unshift(action.payload);
      })
      .addCase(addDiary.rejected, (state) => {
        state.saving = false;
      })
      // UPDATE
      .addCase(editDiary.pending, (state) => {
        state.saving = true;
      })
      .addCase(editDiary.fulfilled, (state, action) => {
        state.saving = false;
        const index = state.entries.findIndex(
          (item) => item.id === action.payload.id
        );
        if (index >= 0) {
          state.entries[index] = action.payload;
        }
      })
      .addCase(editDiary.rejected, (state) => {
        state.saving = false;
      })
      // DELETE
      .addCase(removeDiary.pending, (state) => {
        state.deleting = true;
      })
      .addCase(removeDiary.fulfilled, (state, action) => {
        state.deleting = false;
        state.entries = state.entries.filter((item) => item.id !== action.payload);
      })
      .addCase(removeDiary.rejected, (state) => {
        state.deleting = false;
      });
  },
});

export default diarySlice.reducer;
