import { useState, type FormEvent } from "react";
import {
  type Lead,
  type LeadStatus,
  useCreateLeadMutation,
  useUpdateLeadMutation,
} from "../../../store/slices/leadsApiSlice";
import { type PropertyType } from "../../../store/slices/propertiesApiSlice";
import { useGetAreasQuery } from "../../../store/slices/areasApiSlice";
import { useGetLeadSourcesQuery } from "../../../store/slices/leadSourcesApiSlice";
import { useGetUsersQuery } from "../../../store/slices/usersApiSlice";
import { useAppDispatch, useAppSelector } from "../../../store/store";
import { showNotification } from "../../../store/slices/uiSlice";
import { type CurrencyCode } from "../../../common/constants";
import {
  validateLeadForm,
  extractArray,
  type LeadFormErrors,
} from "../../../common/utils";

export interface SelectItem {
  id: number;
  name: string;
}

export interface AgentItem extends SelectItem {
  role: string;
}

interface ApiErrorShape {
  data?: {
    message?: string | string[];
  };
}

export interface LeadFormState {
  name: string;
  phone: string;
  email: string;
  status: LeadStatus;
  budgetMin: string;
  budgetMax: string;
  propertyType: PropertyType | "";
  bedroomsMin: string;
  preferredAreaIds: number[];
  sourceId: string;
  ownerId: string;
  notes: string;
}

export function useLeadForm(editingLead: Lead | null, onClose: () => void) {
  const dispatch = useAppDispatch();
  const [submitError, setSubmitError] = useState<string | null>(null);
  const { user } = useAppSelector((state) => state.auth);
  const canAssignAgent =
    user?.role === "OWNER" ||
    user?.role === "ADMIN" ||
    user?.role === "SALES_MANAGER";

  const { data: areasRes } = useGetAreasQuery();
  const { data: sourcesRes } = useGetLeadSourcesQuery();
  const { data: usersRes } = useGetUsersQuery(undefined, {
    skip: !canAssignAgent,
  });

  const [createLead, { isLoading: isCreating }] = useCreateLeadMutation();
  const [updateLead, { isLoading: isUpdating }] = useUpdateLeadMutation();
  const isSubmitting = isCreating || isUpdating;

  const [currency, setCurrency] = useState<CurrencyCode>("EGP");
  const [form, setForm] = useState<LeadFormState>(() => ({
    name: editingLead?.name || "",
    phone: editingLead?.phone || "",
    email: editingLead?.email || "",
    status: (editingLead?.status || "INQUIRY") as LeadStatus,
    budgetMin: editingLead?.budgetMin ? String(editingLead.budgetMin) : "",
    budgetMax: editingLead?.budgetMax ? String(editingLead.budgetMax) : "",
    propertyType: (editingLead?.propertyType || "") as PropertyType | "",
    bedroomsMin: editingLead?.bedroomsMin
      ? String(editingLead.bedroomsMin)
      : "",
    preferredAreaIds: editingLead?.preferredAreas?.map((pa) => pa.areaId) || [],
    sourceId: editingLead?.sourceId ? String(editingLead.sourceId) : "",
    ownerId: editingLead?.ownerId ? String(editingLead.ownerId) : "",
    notes: editingLead?.notes || "",
  }));

  const [errors, setErrors] = useState<LeadFormErrors>({});

  const areas = extractArray<SelectItem>(areasRes);
  const sources = extractArray<SelectItem>(sourcesRes);
  const agents = extractArray<AgentItem>(usersRes);

  const clearFieldError = (field: keyof LeadFormErrors) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const updateField = <K extends keyof LeadFormState>(
    field: K,
    value: LeadFormState[K],
  ) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (submitError) {
      setSubmitError(null);
    }
    if (field in errors) {
      clearFieldError(field as keyof LeadFormErrors);
    }
  };

  const toggleArea = (areaId: number) => {
    setForm((prev) => ({
      ...prev,
      preferredAreaIds: prev.preferredAreaIds.includes(areaId)
        ? prev.preferredAreaIds.filter((id) => id !== areaId)
        : [...prev.preferredAreaIds, areaId],
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const validationErrors = validateLeadForm({
      name: form.name,
      phone: form.phone,
      email: form.email,
      budgetMin: form.budgetMin,
      budgetMax: form.budgetMax,
      bedroomsMin: form.bedroomsMin,
      notes: form.notes,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const cleanPhone = form.phone.replace(/[\s()-]/g, "");

    const payload = {
      name: form.name.trim(),
      phone: cleanPhone,
      status: form.status,
      ...(form.email.trim() && { email: form.email.trim().toLowerCase() }),
      ...(form.budgetMin && { budgetMin: Number(form.budgetMin) }),
      ...(form.budgetMax && { budgetMax: Number(form.budgetMax) }),
      ...(form.propertyType && { propertyType: form.propertyType }),
      ...(form.bedroomsMin && { bedroomsMin: Number(form.bedroomsMin) }),
      preferredAreaIds: form.preferredAreaIds,
      ...(form.sourceId && { sourceId: Number(form.sourceId) }),
      ...(canAssignAgent && form.ownerId && { ownerId: Number(form.ownerId) }),
      ...(form.notes.trim() && { notes: form.notes.trim() }),
    };

    try {
      if (editingLead) {
        await updateLead({ id: editingLead.id, ...payload }).unwrap();
        dispatch(
          showNotification({
            type: "success",
            message: "Lead updated successfully.",
          }),
        );
      } else {
        await createLead(payload).unwrap();
        dispatch(
          showNotification({
            type: "success",
            message: "New lead added to pipeline!",
          }),
        );
      }
      onClose();
    } catch (err: unknown) {
      const apiErr = err as ApiErrorShape;
      const msg = apiErr?.data?.message || "Failed to save lead details.";
      const message = Array.isArray(msg) ? msg[0] : msg;

      setSubmitError(message);
      dispatch(
        showNotification({
          type: "error",
          message,
        }),
      );
    }
  };

  return {
    form,
    errors,
    submitError,
    currency,
    setCurrency,
    updateField,
    clearFieldError,
    toggleArea,
    handleSubmit,
    isSubmitting,
    canAssignAgent,
    areas,
    sources,
    agents,
  };
}
