@isTest
public class JobApplicationControllerTest {
    
    @TestSetup
    static void setupData() {
        List<Job_Application__c> apps = new List<Job_Application__c>();
            apps.add(new Job_Application__c(
                Company_Name__c='Google',
                Role__c='Salesforce Developer',
                Status__c='Applied',
                Applied_Date__c=Date.today()
            ));
            apps.add(new Job_Application__c(
                Company_Name__c='Infosys',
                Role__c='Salesforce Admin',
                Status__c='Interview Scheduled',
                Applied_Date__c=Date.today()
            ));

            insert apps;
    }

    @isTest
    static void testGetAllApplications(){
        List<Job_Application__c> result = JobApplicationController.getAllApplications();
        System.assertEquals(2, result.size(), 'Should return 2 applications');
    }

    @isTest
    static void testGetApplicationsByStatus(){
        List<Job_Application__c> result = JobApplicationController.getApplicationByStatus('Applied');
        System.assertEquals(1, result.size(), 'Should return 1 applied application');
    }

    @isTest
    static void testGetStatusCount(){
        Map<String, Integer> result = JobApplicationController.getStatusCount();
        System.assert(result.containsKey('Applied'), 'Should have Applied status');
    }
}