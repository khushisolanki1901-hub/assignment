import { LightningElement, track, wire } from 'lwc';
import getAllSpeakers from '@salesforce/apex/SpeakerController.getAllSpeakers';
import searchSpeakers from '@salesforce/apex/SpeakerController.searchSpeakers';

export default class SpeakerSearch extends LightningElement {

    @track speakers = [];
    @track speakerOptions = [];
    searchKey = '';
    
    speciality = 'All';
    
    
    
    @track selectedSpeakerId;
    @track selectedBio;
    @track selectedSpeciality;

    specialityOptions = [
        { label: 'All', value: 'All' },
        { label: 'Apex', value: 'Apex' },
        { label: 'LWC', value: 'LWC' },
        { label: 'Integrations', value: 'Integrations' },
        { label: 'Architecture', value: 'Architecture' },
       { label: 'None', value: '' },
        
    ];

    @wire(getAllSpeakers)
    wiredSpeakers({ data }) {
        if (data) {
            this.speakerOptions = data.map(sp => ({
                label: sp.Name,
                value: sp.Id
            }));
        }
    }

     handleInputChange(event) {
        this.searchKey = event.target.value;
    }

    handleSearch() {
        searchSpeakers({ searchKey: this.searchKey })
            .then(result => {
                this.speakers = result;
            })
            .catch(error => {
                console.error(error);
            });
    }

    get showResults() {
        return this.speakers.length > 0;
    }

    

    

    
    handleBookSpeaker(event) {
        const speakerId = event.detail;

        const speaker = this.speakers.find(sp => sp.Id === speakerId);

        this.selectedSpeakerId = speaker.Id;
        this.selectedBio = speaker.Bio__c;
        console.log('this.selectedBio');
        this.selectedSpeciality = speaker.Speciality__c;
    }

    get showTable() {
        return this.speakers && this.speakers.length > 0;
    }
}