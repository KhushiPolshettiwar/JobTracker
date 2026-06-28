import {LightningElement, track, wire} from 'lwc';
import {ShowToastEvent} from 'lightning/platformShowToastEvent';
import { publish, MessageContext } from 'lightning/messageService';
import ApplicationSaved from '@salesforce/messageChannel/ApplicationSaved__c';
import saveApplication from '@salesforce/apex/JobApplicationController.saveApplication';

export default class JobApplicationForm extends LightningElement {

    @track companyName = '';
    @track role = '';
    @track status = 'Applied';
    @track appliedDate = '';
    @track jobUrl = '';
    @track notes = '';
    @track expectedSalary = '';
    @track showSuccess = '';
    
    @wire(MessageContext) messageContext;
    
    get statusOptions(){
        return [
            {label: 'Applied', value: 'Applied'},
            {label: 'Interview Scheduled', value: 'Interview Scheduled'},
            {label: 'Interview Done', value: 'Interview Done'},
            {label: 'Offer Received', value: 'Offer Received'},
            {label: 'Rejected', value: 'Rejected'},
            {label: 'Withdrawn', value: 'Withdrawn'}
        ];
    }

    //handle input changes
    handleCompanyName(event){this.companyName = event.target.value;}
    handleRole(event){this.role = event.target.value;}
    handleStatus(event){this.status = event.target.value;}
    handleAppliedDate(event){this.appliedDate = event.target.value;}
    handleJobUrl(event){this.jobUrl = event.target.value;}
    handleNotes(event){this.notes = event.target.value;}
    handleExpectedSalary(event){this.expectedSalary = event.target.value;}

    //validate required fields
    isValid(){
        const allValid =[
            ...this.template.querySelectorAll('lightning-input'),
        ].reduce((validSoFar, inputField) =>{
           inputField.reportValidity();
            return validSoFar && inputField.checkValidity();
        }, true);
        return allValid;
    }
    
    //save the application
    handleSave(){
        if(!this.isValid()) return;

        saveApplication({
            companyName: this.companyName,
            role: this.role,
            status: this.status,
            appliedDate: this.appliedDate,
            jobUrl: this.jobUrl,
            notes: this.notes,
            expectedSalary: this.expectedSalary
        })
        .then(() => {
            this.dispatchEvent(new ShowToastEvent(
                {
                    title: 'Success',
                    message: 'Job Application saved successfully',
                    variant: 'success'
                }
            ));
            console.log('test1');
            this.handleClear();
            
            // Publish message so the list component knows to refresh
            publish(this.messageContext, ApplicationSaved, {
                refresh: true
            });
            
            
        })
        .catch(error => {
            this.dispatchEvent(new ShowToastEvent(
                {
                    title: 'Error',
                    message: error.body.message,
                    variant: 'error'
                }
            ));
            console.log('test2');
        });
    }

    //clear form
    handleClear(){
        this.companyName = '';
        this.role = '';
        this.status = 'Applied';
        this.appliedDate = '';
        this.jobUrl = '';
        this.notes = '';
        this.expectedSalary = '';
        
    }

}

