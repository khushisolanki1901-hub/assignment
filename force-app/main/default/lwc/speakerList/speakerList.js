import { LightningElement, api } from 'lwc';

export default class SpeakerList extends LightningElement {
    @api speakers;

    columns = [
        { label: 'Name', fieldName: 'Name' },
        { label: 'Email', fieldName: 'Email__c' },
        { label: 'Speciality', fieldName: 'Speciality__c' },
        {
            type: 'button',
            typeAttributes: {
                label: 'Book Session',
                name: 'book',
                variant: 'brand'
            }
        }
    ];

    handleRowAction(event) {
        const action = event.detail.action.name;
        const row = event.detail.row;

        if (action === 'book') {
            this.dispatchEvent(
                new CustomEvent('bookspeaker', {
                    detail: row.Id,
                    bubbles: true,
                    composed: true
                })
            );
        }
    }
}