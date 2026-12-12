export default function AdminPropertiesCreatePage() {
  return (
    <div className="max-w-2xl space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Create Property Listing</h1>
      <p className="text-sm text-stone-500">
        Validated against @egy-property/schemas createPropertySchema and persisted to ASP.NET Core /v1/properties.
      </p>
    </div>
  );
}
