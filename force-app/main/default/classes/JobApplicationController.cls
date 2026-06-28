public with sharing class JobApplicationController {

    //method 1- get all job application
    @AuraEnabled(cacheable=true)
    public static List<Job_Application__c> getAllApplications() {
        return [SELECT Id, Name, Company_Name__c, Role__c, Status__c, Applied_Date__c, Job_URL__c, Expected_Salary__c, Notes__c FROM Job_Application__c ORDER BY Applied_Date__c DESC];
    }

    //method 2 - Get applications by status
    @AuraEnabled(cacheable=true)
    public static List<Job_Application__c> getApplicationByStatus(String status) {
        return [SELECT Id, Name, Company_Name__c, Role__c, Status__c, Applied_Date__c FROM Job_Application__c WHERE Status__c = :status ORDER BY Applied_Date__c DESC];
    }

    //method 3 - get count ofm application per status
    @AuraEnabled(cacheable=true)
    public static Map<String, Integer> getStatusCount() {
        Map<String, Integer> countMap = new Map<String, Integer>();
        List<AggregateResult> results = [SELECT Status__c status, COUNT(Id) total FROM Job_Application__c GROUP BY Status__c];

        for(AggregateResult ar : results) {
            countMap.put(
                (String)ar.get('status'),
                (Integer)ar.get('total'));
        }
        return countMap;
    }

    //method 4 - save a new job application
    @AuraEnabled
    public static Job_Application__c saveApplication(
        String companyName, 
        String role, 
        String status, 
        Date appliedDate, 
        String jobUrl, 
        String notes,
        Decimal expectedSalary
    ) {
       Job_Application__c app = new Job_Application__c();
            app.Company_Name__c = companyName;
            app.Role__c = role;
            app.Status__c = status;
            app.Applied_Date__c = appliedDate;
            app.Job_URL__c = jobUrl;
            app.Notes__c = notes;
            app.Expected_Salary__c = expectedSalary;

            insert app;
            return app;
    }

    //method 5 - update an existing job application
    @AuraEnabled
    public static Job_Application__c updateApplication(String recordId,
        String companyName, 
        String role, 
        String status, 
        Date appliedDate, 
        String jobUrl, 
        String notes,
        Decimal expectedSalary){
        Job_Application__c app = new Job_Application__c();
        app.Id = recordId;
        app.Company_Name__c = companyName;
        app.Role__c = role;
        app.Status__c = status;
        app.Applied_Date__c = appliedDate;
        app.Job_URL__c = jobUrl;
        app.Notes__c = notes;
        app.Expected_Salary__c = expectedSalary;
        update app;
        return  app; 
        }

    @AuraEnabled
    public static void deleteApplication(String recordId){
        Job_Application__c app = new Job_Application__c(Id = recordId);
        delete app;
    }
}