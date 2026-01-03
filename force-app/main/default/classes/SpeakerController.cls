public with sharing class SpeakerController {

  
    @AuraEnabled(cacheable=true)
    public static List<Speaker__c> getAllSpeakers() {
        return [
            SELECT Id, Name
            FROM Speaker__c
            ORDER BY Name
        ];
    }

   @AuraEnabled(cacheable=true)
    public static List<Speaker__c> searchSpeakers(String searchKey) {

        String query =
            'SELECT Id, Name, Email__c, Bio__c, Speciality__c ' +
            'FROM Speaker__c';

        if (String.isNotBlank(searchKey)) {
            String key = '%' + String.escapeSingleQuotes(searchKey) + '%';

            query +=
                ' WHERE Name LIKE \'' + key + '\'' +
                ' OR Speciality__c LIKE \'' + key + '\'';
        }

        query += ' ORDER BY Name';

        return Database.query(query);
    }





   
    @AuraEnabled(cacheable=true)
    public static Speaker__c getSpeakerDetails(Id speakerId) {
        return [
            SELECT Id, Bio__c, Speciality__c
            FROM Speaker__c
            WHERE Id = :speakerId
            LIMIT 1
        ];
    }

    
 @AuraEnabled(cacheable=true)
public static Boolean isSpeakerAvailable(
    Id speakerId,
    Date sessionDate,
    String startTimeStr,
    String endTimeStr
) {
    if (startTimeStr == null || endTimeStr == null) {
        throw new AuraHandledException('Start Time and End Time are required');
    }

    List<String> startParts = startTimeStr.split(':');
    List<String> endParts   = endTimeStr.split(':');

    Time newStart = Time.newInstance(
        Integer.valueOf(startParts[0]),
        Integer.valueOf(startParts[1]), 0, 0
    );

    Time newEnd = Time.newInstance(
        Integer.valueOf(endParts[0]),
        Integer.valueOf(endParts[1]), 0, 0
    );

    List<Speaker_Assignment__c> assignments = [
        SELECT
            Session__r.Start_Time__c,
            Session__r.End_Time__c
        FROM Speaker_Assignment__c
        WHERE Speaker__c = :speakerId
        AND Session__r.Session_Date__c = :sessionDate
    ];

    for (Speaker_Assignment__c sa : assignments) {
        if (sa.Session__r == null) continue;

        if (newStart < sa.Session__r.End_Time__c &&
            newEnd   > sa.Session__r.Start_Time__c) {
            return false;
        }
    }
    return true;
}

@AuraEnabled
public static Id bookSession(
    Id speakerId,
    Date sessionDate,
    String startTimeStr,
    String endTimeStr
) {
   
    if (speakerId == null || sessionDate == null ||
        startTimeStr == null || endTimeStr == null) {

       
        throw new AuraHandledException('All fields are required');
    }

   
    List<String> startParts = startTimeStr.split(':');
    List<String> endParts   = endTimeStr.split(':');

    System.debug('Parsed Start Parts => ' + startParts);
    System.debug('Parsed End Parts   => ' + endParts);

    Time startTime = Time.newInstance(
        Integer.valueOf(startParts[0]),
        Integer.valueOf(startParts[1]), 0, 0
    );

    Time endTime = Time.newInstance(
        Integer.valueOf(endParts[0]),
        Integer.valueOf(endParts[1]), 0, 0
    );

    System.debug('Converted Start Time => ' + startTime);
    System.debug('Converted End Time   => ' + endTime);

   
    Session__c session = new Session__c(
        Name = 'Auto Booked Session',
        Session_Date__c = sessionDate,
        Start_Time__c = startTime,
        End_Time__c = endTime,
        Level__c = 'Beginner'
    );

    System.debug('Session Before Insert => ' + session);

    insert session;

    System.debug('Session Inserted. Id => ' + session.Id);

   
    Speaker_Assignment__c assignment = new Speaker_Assignment__c(
        Speaker__c = speakerId,
        Session__c = session.Id
    );

    System.debug('Speaker Assignment Before Insert => ' + assignment);

    insert assignment;

    System.debug('Speaker Assignment Inserted. Id => ' + assignment.Id);
    System.debug('bookSession() END');

    return assignment.Id;
}


}