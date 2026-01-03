import { LightningElement, api, track } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';

import isSpeakerAvailable from '@salesforce/apex/SpeakerController.isSpeakerAvailable';
import bookSession from '@salesforce/apex/SpeakerController.bookSession';

export default class BookSession extends LightningElement {

    @api speakerId;
    @api bio;
    @api speciality;

    sessionDate;
    startTime;
    endTime;

    @track disableButton = true;



    isDateTimeValid = false;

    handleDateChange(event) {
        this.sessionDate = event.target.value;
        this.validateDateTime();
    }

    handleStartTime(event) {
        this.startTime = event.target.value;
        this.validateDateTime();
    }

    handleEndTime(event) {
        this.endTime = event.target.value;
        this.validateDateTime();
    }

  
    validateDateTime() {
    this.disableButton = false;
    this.isDateTimeValid = true;

    
    if (!this.sessionDate || !this.startTime || !this.endTime) {
        this.disableButton = true;
        return;
    }

   
    const now = new Date();


    const selectedDate = new Date(this.sessionDate);
    selectedDate.setHours(0, 0, 0, 0);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

 
    if (selectedDate < today) {
        this.showToast(
            'Invalid Date',
            'Session date must be in the future',
            'error'
        );
        this.disableButton = true;
        this.isDateTimeValid = false;
        return;
    }

    
    const startDateTime = new Date(`${this.sessionDate}T${this.startTime}`);
    const endDateTime = new Date(`${this.sessionDate}T${this.endTime}`);

  
    if (selectedDate.getTime() === today.getTime() && startDateTime <= now) {
        this.showToast(
            'Invalid Start Time',
            'Start time must be in the future',
            'error'
        );
        this.disableButton = true;
        this.isDateTimeValid = false;
        return;
    }

    
    if (endDateTime <= startDateTime) {
        this.showToast(
            'Invalid Time Range',
            'End time must be after start time',
            'error'
        );
        this.disableButton = true;
        this.isDateTimeValid = false;
        return;
    }

 
    this.disableButton = false;
    this.isDateTimeValid = true;

    
    this.checkAvailability();
}
    checkAvailability() {
       
        if (!this.sessionDate || !this.startTime || !this.endTime) {
            console.warn('Missing inputs, skipping Apex call');
            this.disableButton = true;
            return;
        }

        isSpeakerAvailable({
            speakerId: this.speakerId,
            sessionDate: this.sessionDate,
            startTimeStr: this.startTime,
            endTimeStr: this.endTime
})
        .then(result => {
            console.log('Availability Result:', result);

            if (result) {
                this.disableButton = false;
            } else {
                this.disableButton = true;
                this.showToast(
                    'Not Available',
                    'Slot is already booked, try another date',
                    'error'
                );
            }
        })
        .catch(error => {
            console.error('Apex Error:', error);
        });
    }

   
    handleBook() {
        

        bookSession({
            speakerId: this.speakerId,
            sessionDate: this.sessionDate,
            startTimeStr: this.startTime,
            endTimeStr: this.endTime
        })
        .then(() => {
            console.log('Session booked successfully');
            this.showToast(
                'Success',
                'Session booked successfully',
                'success'
            );
            this.disableButton = true;
        })
        .catch(error => {
            console.error('Booking Error:', error);
            this.showToast(
                'Error',
                error.body?.message || 'Unknown error',
                'error'
            );
        });
    }

   
    showToast(title, message, variant) {
        this.dispatchEvent(
            new ShowToastEvent({ title, message, variant })
        );
    }
}