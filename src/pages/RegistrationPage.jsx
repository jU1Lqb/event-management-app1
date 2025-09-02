import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../components/Card';
import LoadingSpinner from '../components/LoadingSpinner';

const RegistrationPage = ({ navigate, eventId, currentUserId, addToast, setIsLoading, fetchAllData }) => {
    const [event, setEvent] = useState(null);
    const [formFields, setFormFields] = useState([]);
    const [responses, setResponses] = useState({});

    useEffect(() => {
        if (!eventId) return;
        setIsLoading(true);
        Promise.all([
            fetch(`http://localhost/event-checkin/api.php?action=get_event_details&id=${eventId}`).then(res => res.json()),
            fetch(`http://localhost/event-checkin/api.php?action=get_event_form_fields&event_id=${eventId}`).then(res => res.json())
        ]).then(([eventData, fieldsData]) => {
            if (!eventData.error) setEvent(eventData);
            if (!fieldsData.error) setFormFields(fieldsData);
        }).finally(() => setIsLoading(false));
    }, [eventId, setIsLoading]);

    const handleResponseChange = (fieldId, value) => {
        setResponses(prev => ({ ...prev, [fieldId]: value }));
    };

    const handleFinalizeRegistration = () => {
        setIsLoading(true);
        const formData = new FormData();
        formData.append('action', 'create_booking');
        formData.append('event_id', eventId);
        formData.append('user_id', currentUserId);
        formData.append('responses', JSON.stringify(responses));

        fetch('http://localhost/event-checkin/api.php', {
            method: 'POST',
            body: formData
        })
        .then(res => res.json())
        .then(data => {
            if (data.success) {
                addToast('Booking Successful', `You are now registered for ${event.name}.`, 'success');
                fetchAllData();
                navigate('bookings');
            } else {
                addToast('Booking Failed', data.message, 'error');
            }
        })
        .catch(err => {
            console.error("Booking error:", err);
            addToast('Connection Error', 'Could not complete your registration.', 'error');
        })
        .finally(() => setIsLoading(false));
    };

    if (!event) return <LoadingSpinner />;

    return (
        <Card className="max-w-2xl mx-auto">
            <CardHeader>
                <CardTitle>Register for: {event.name}</CardTitle>
                <CardDescription>Please provide the following information to complete your registration.</CardDescription>
            </CardHeader>
            <CardContent>
                {formFields.length > 0 ? (
                    <form className="space-y-4">
                        {formFields.map(field => (
                            <div key={field.id}>
                                <label htmlFor={`field_${field.id}`} className="block text-sm font-medium text-gray-700">{field.field_label}</label>
                                <input 
                                    type="text" 
                                    id={`field_${field.id}`}
                                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm p-2"
                                    onChange={(e) => handleResponseChange(field.id, e.target.value)}
                                    required 
                                />
                            </div>
                        ))}
                    </form>
                ) : (
                    <p className="text-center text-gray-600">No additional information required. Click below to confirm.</p>
                )}
                <div className="flex gap-4 mt-6">
                    <button onClick={() => navigate('event-details')} className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-md font-semibold hover:bg-gray-100 transition-colors">
                        Cancel
                    </button>
                    <button onClick={handleFinalizeRegistration} className="flex-1 bg-green-600 text-white py-2 px-4 rounded-md font-semibold hover:bg-green-700 transition-colors">
                        Confirm Registration
                    </button>
                </div>
            </CardContent>
        </Card>
    );
};

export default RegistrationPage;