import { formatDisplayAddress } from '@/components/shared/displayFormatters'

type Location = {
  address: string
  locationName: string
}

type LocationFormValues = {
  locAddress: string
  locName: string
  locType: string
  locPrice: string
}

type EventFormValues = {
  name: string
  address: string
  date: string
  startTime: string
  endTime: string
}

export default function EventCreateForm({
  eventValues,
  locations,
  showLocationForm,
  locationValues,
  formError,
  locFormError,
  onSubmit,
  onEventFieldChange,
  onToggleLocationForm,
  onLocationFieldChange,
  onCreateLocation,
}: {
  eventValues: EventFormValues
  locations: Location[]
  showLocationForm: boolean
  locationValues: LocationFormValues
  formError: string
  locFormError: string
  onSubmit: (e: React.FormEvent) => Promise<void>
  onEventFieldChange: (field: keyof EventFormValues, value: string) => void
  onToggleLocationForm: () => void
  onLocationFieldChange: (field: keyof LocationFormValues, value: string) => void
  onCreateLocation: (e: React.FormEvent) => Promise<void>
}) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6 mb-8">
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Create Event</h2>
      <form onSubmit={onSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <input
          type="text"
          placeholder="Event Name"
          value={eventValues.name}
          onChange={(e) => onEventFieldChange('name', e.target.value)}
          required
          className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <div className="flex gap-2">
          <select
            value={eventValues.address}
            onChange={(e) => onEventFieldChange('address', e.target.value)}
            required
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white flex-1"
          >
            <option value="">Select location...</option>
            {locations.map((loc) => (
              <option key={loc.address} value={loc.address}>
                {loc.locationName} - {formatDisplayAddress(loc.address)}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={onToggleLocationForm}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium transition-colors whitespace-nowrap"
          >
            {showLocationForm ? 'Cancel' : '+ New'}
          </button>
        </div>
        {showLocationForm && (
          <div className="sm:col-span-2 border border-gray-200 rounded-md p-4 bg-gray-50">
            <h3 className="text-sm font-medium text-gray-700 mb-3">New Location</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="Address"
                value={locationValues.locAddress}
                onChange={(e) => onLocationFieldChange('locAddress', e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="text"
                placeholder="Location Name"
                value={locationValues.locName}
                onChange={(e) => onLocationFieldChange('locName', e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="text"
                placeholder="Location Type"
                value={locationValues.locType}
                onChange={(e) => onLocationFieldChange('locType', e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <input
                type="number"
                placeholder="Price Per Hour"
                value={locationValues.locPrice}
                onChange={(e) => onLocationFieldChange('locPrice', e.target.value)}
                step="0.01"
                min="0"
                className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <button
              type="button"
              onClick={onCreateLocation}
              className="mt-2 bg-gray-700 text-white text-sm font-medium rounded-md px-3 py-1.5 hover:bg-gray-800 transition-colors"
            >
              Add Location
            </button>
            {locFormError && <p className="text-red-600 text-sm mt-2">{locFormError}</p>}
          </div>
        )}
        <input
          type="date"
          value={eventValues.date}
          onChange={(e) => onEventFieldChange('date', e.target.value)}
          required
          className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <div className="flex gap-2">
          <input
            type="time"
            value={eventValues.startTime}
            onChange={(e) => onEventFieldChange('startTime', e.target.value)}
            required
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent flex-1"
          />
          <input
            type="time"
            value={eventValues.endTime}
            onChange={(e) => onEventFieldChange('endTime', e.target.value)}
            required
            className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent flex-1"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            className="bg-blue-600 text-white text-sm font-medium rounded-md px-4 py-2 hover:bg-blue-700 transition-colors"
          >
            Create Event
          </button>
        </div>
        {formError && (
          <p className="sm:col-span-2 text-red-600 text-sm">{formError}</p>
        )}
      </form>
    </div>
  )
}
