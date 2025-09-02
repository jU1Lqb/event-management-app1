import React, { useState, useEffect } from 'react';
import { useData } from '../contexts/DataContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './Card';
import { Trash2 } from 'lucide-react';

const EventForm = ({ editingEvent, setIsCreatingEvent, setEditingEvent }) => {
    // Get the REAL function from the context
    const { handleCreateOrUpdateEvent } = useData();

    // All the internal state of the form remains the same
    const [eventName, setEventName] = useState('');
    const [eventCategory, setEventCategory] = useState('General');
    const [eventSchedule, setEventSchedule] = useState('');
    const [eventVenue, setEventVenue] = useState('');
    const [eventPrice, setEventPrice] = useState('0.00');
    const [eventDescription, setEventDescription] = useState('');
    const [imageFile, setImageFile] = useState(null);
    const [customFields, setCustomFields] = useState([]);

    useEffect(() => {
        if (editingEvent) {
            setEventName(editingEvent.name);
            setEventCategory(editingEvent.category);
            setEventSchedule(editingEvent.date ? editingEvent.date.replace(' ', 'T').substring(0, 16) : '');
            setEventVenue(editingEvent.venue);
            setEventPrice(parseFloat(editingEvent.price).toFixed(2));
            setEventDescription(editingEvent.description || '');
            setImageFile(null); // Reset file input
            
            // Fetch custom fields for the event
            fetch(`http://localhost/event-checkin/api.php?action=get_event_form_fields&event_id=${editingEvent.id}`)
                .then(res => res.json())
                .then(data => {
                    if (data && !data.error) {
                        setCustomFields(data);
                    }
                });
        } else {
            // Reset all fields for a new event
            setEventName('');
            setEventCategory('General');
            setEventSchedule('');
            setEventVenue('');
            setEventPrice('0.00');
            setEventDescription('');
            setImageFile(null);
            setCustomFields([]);
        }
    }, [editingEvent]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const eventData = {
            name: eventName,
            category: eventCategory,
            date: eventSchedule,
            venue: eventVenue,
            price: eventPrice,
            description: eventDescription,
            image: imageFile,
            customFields: customFields
        };
        // Call the REAL function from the context
        handleCreateOrUpdateEvent(eventData, editingEvent, () => {
            // This is a callback function that runs on success
            setIsCreatingEvent(false);
            setEditingEvent(null);
        });
    };
    
    const addCustomField = () => {
        setCustomFields([...customFields, { id: `new_${Date.now()}`, field_label: '', field_type: 'text' }]);
    };

    const handleCustomFieldChange = (index, value) => {
        const newFields = [...customFields];
        newFields[index].field_label = value;
        setCustomFields(newFields);
    };

    const removeCustomField = (index) => {
        const newFields = customFields.filter((_, i) => i !== index);
        setCustomFields(newFields);
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle>{editingEvent ? 'Edit Event' : 'Create New Event'}</CardTitle>
                <CardDescription>{editingEvent ? 'Modify event details.' : 'Fill out the details to post your event.'}</CardDescription>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Event Name */}
                    <div>
                        <label htmlFor="eventName" className="block text-sm font-medium text-gray-700">Event Name</label>
                        <input type="text" id="eventName" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2" value={eventName} onChange={(e) => setEventName(e.target.value)} required />
                    </div>
                    {/* Category */}
                    <div>
                        <label htmlFor="eventCategory" className="block text-sm font-medium text-gray-700">Category</label>
                        <input type="text" id="eventCategory" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2" value={eventCategory} onChange={(e) => setEventCategory(e.target.value)} required />
                    </div>
                    {/* Schedule */}
                    <div>
                        <label htmlFor="schedule" className="block text-sm font-medium text-gray-700">Schedule</label>
                        <input type="datetime-local" id="schedule" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2" value={eventSchedule} onChange={(e) => setEventSchedule(e.target.value)} required />
                    </div>
                    {/* Venue */}
                    <div>
                        <label htmlFor="venue" className="block text-sm font-medium text-gray-700">Venue/Location</label>
                        <input type="text" id="venue" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2" value={eventVenue} onChange={(e) => setEventVenue(e.target.value)} required />
                    </div>
                    {/* Price */}
                    <div>
                        <label htmlFor="price" className="block text-sm font-medium text-gray-700">Price (0 for Free)</label>
                        <input type="number" id="price" step="0.01" min="0" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2" value={eventPrice} onChange={(e) => setEventPrice(e.target.value)} required />
                    </div>
                    {/* Description */}
                    <div>
                        <label htmlFor="description" className="block text-sm font-medium text-gray-700">Description</label>
                        <textarea id="description" rows="4" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2" value={eventDescription} onChange={(e) => setEventDescription(e.target.value)} />
                    </div>
                    {/* Image Upload */}
                    <div>
                        <label htmlFor="image" className="block text-sm font-medium text-gray-700">Event Image</label>
                        <input type="file" id="image" className="mt-1 block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" onChange={(e) => setImageFile(e.target.files[0])} />
                    </div>

                    {/* Custom Registration Form Section */}
                    <div className="pt-4 border-t">
                        <h4 className="text-lg font-semibold text-gray-800 mb-2">Custom Registration Form</h4>
                        <p className="text-sm text-gray-500 mb-4">Add custom questions for your attendees.</p>
                        <div className="space-y-3">
                            {customFields.map((field, index) => (
                                <div key={field.id || index} className="flex items-center gap-2">
                                    <input
                                        type="text"
                                        placeholder={`Question ${index + 1}`}
                                        value={field.field_label}
                                        onChange={(e) => handleCustomFieldChange(index, e.target.value)}
                                        className="flex-grow rounded-md border-gray-300 shadow-sm p-2"
                                    />
                                    <button type="button" onClick={() => removeCustomField(index)} className="p-2 text-red-500 hover:bg-red-100 rounded-full">
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                        <button type="button" onClick={addCustomField} className="mt-3 text-sm text-indigo-600 font-semibold hover:underline">
                            + Add Question
                        </button>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-4 pt-4 border-t">
                        <button type="submit" className="flex-1 bg-indigo-600 text-white py-2 px-4 rounded-md font-semibold hover:bg-indigo-700 transition-colors">
                            {editingEvent ? 'Update Event' : 'Post Event'}
                        </button>
                        <button type="button" onClick={() => { setIsCreatingEvent(false); setEditingEvent(null); }} className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-md font-semibold hover:bg-gray-100 transition-colors">
                            Cancel
                        </button>
                    </div>
                </form>
            </CardContent>
        </Card>
    );
};

export default EventForm;
