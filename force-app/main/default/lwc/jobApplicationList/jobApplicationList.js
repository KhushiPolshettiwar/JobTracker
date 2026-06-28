import { LightningElement, wire, track } from 'lwc';
import getAllApplications from '@salesforce/apex/JobApplicationController.getAllApplications';
import { subscribe, MessageContext } from 'lightning/messageService';
import { refreshApex } from '@salesforce/apex';
import ApplicationSaved from '@salesforce/messageChannel/ApplicationSaved__c';
import {ShowToastEvent } from 'lightning/platformShowToastEvent';
import updateApplication from '@salesforce/apex/JobApplicationController.updateApplication';
import deleteApplication from '@salesforce/apex/JobApplicationController.deleteApplication';
export default class JobApplicationList extends LightningElement {
    
    @track applications;
    @track error;
    @track isLoading = true;
    @track showEditModal =false;
    @track editRecord = {};

    wiredApplicationsResult; // store the full wire result for refreshApex

    @wire(MessageContext)
    messageContext;

    subscription = null;

    // Wire decorator - automatically calls Apex when component loads
    @wire(getAllApplications)
    wiredApplications(result) {
    this.wiredApplicationsResult = result;
    this.isLoading = false;
        
        if (result.data) {
            this.applications = result.data;
            this.error = undefined;
        } else if (result.error) {
            this.error = result.error;
            this.applications = undefined;
        }
    }

    connectedCallback() {
        this.subscribeToMessageChannel();
    }

    subscribeToMessageChannel() {
        if (!this.subscription) {
            this.subscription = subscribe(
                this.messageContext,
                ApplicationSaved,
                (message) => this.handleMessage(message)
            );
        }
    }

    handleMessage(message) {
        if (message.refresh) {
            // Re-fetch fresh data from Apex
            refreshApex(this.wiredApplicationsResult);
        }
    }

    
    // Getter - returns true only if there are applications
    get hasApplications() {
        return this.applications && this.applications.length > 0;
    }

    get statusOptions() {
        return [
             {label: 'Applied', value: 'Applied'},
            {label: 'Interview Scheduled', value: 'Interview Scheduled'},
            {label: 'Interview Done', value: 'Interview Done'},
            {label: 'Offer Received', value: 'Offer Received'},
            {label: 'Rejected', value: 'Rejected'},
            {label: 'Withdrawn', value: 'Withdrawn'}
        ];
    }

    //deleteeeee
    handleDelete(event){
        const recordId = event.target.dataset.id;

        //simple confirm dialog
        if(!confirm('Are you sure you want to delete this application?')) return;
            
       deleteApplication({ recordId })
                .then(() => {
                    this.dispatchEvent(
                        new ShowToastEvent({
                            title: 'Success',
                            message: 'Application deleted successfully',
                            variant: 'success'
                        })
                    );
                    return refreshApex(this.wiredApplicationsResult);
                })
                .catch(error => {
                    this.dispatchEvent(
                        new ShowToastEvent({
                            title: 'Error deleting record',
                            message: error.body ? error.body.message : error.message,
                            variant: 'error'
                            })
                );
                });
    }

    //edit
    handleEdit(event){
        const recordId = event.target.dataset.id;

        //find the click record from list
        const record = this.applications.find(app => app.Id === recordId);

        //deep copy so edits dont affect the original list
        this.editRecord = { ...record };
        this.showEditModal = true;
    }

    handleEditField(event) {
        const field = event.target.dataset.field;
        this.editRecord = { ...this.editRecord, [field]: event.target.value };
    }

    handleCancelEdit() {
        this.showEditModal = false;
        this.editRecord = {};
    }

    handleSaveEdit() {
        updateApplication({
            recordId: this.editRecord.Id,
            companyName: this.editRecord.Company_Name__c,
            role: this.editRecord.Role__c,
            status: this.editRecord.Status__c,
            appliedDate: this.editRecord.Applied_Date__c,
            jobUrl: this.editRecord.Job_URL__c,
            notes: this.editRecord.Notes__c,
            expectedSalary: this.editRecord.Expected_Salary__c || null
        })
        .then(() => {
            this.dispatchEvent(new ShowToastEvent({
                title: 'Updated',
                message: 'Application updated successfully',
                variant: 'success'
            }));
            this.showEditModal = false;
            this.editRecord = {};
            refreshApex(this.wiredApplicationsResult);
        })
        .catch(error => {
            this.dispatchEvent(new ShowToastEvent({
                title: 'Error',
                message: error.body.message,
                variant: 'error'
            }));
        });
    }
}