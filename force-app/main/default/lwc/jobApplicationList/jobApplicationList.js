import { LightningElement, wire, track } from 'lwc';
import getAllApplications from '@salesforce/apex/JobApplicationController.getAllApplications';
import { subscribe, MessageContext } from 'lightning/messageService';
import { refreshApex } from '@salesforce/apex';
import ApplicationSaved from '@salesforce/messageChannel/ApplicationSaved__c';

export default class JobApplicationList extends LightningElement {
    
    @track applications;
    @track error;
    @track isLoading = true;

    // Wire decorator - automatically calls Apex when component loads
    @wire(getAllApplications)
    wiredApplications({ error, data }) {
        this.isLoading = false;
        
        if (data) {
            this.applications = data;
            this.error = undefined;
        } else if (error) {
            this.error = error;
            this.applications = undefined;
        }
    }

    // Getter - returns true only if there are applications
    get hasApplications() {
        return this.applications && this.applications.length > 0;
    }
}