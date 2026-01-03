trigger SpeakerAssignmentTrigger on Speaker_Assignment__c (before insert) {
    if (Trigger.isBefore && Trigger.isInsert) {
        SpeakerAssignmentTriggerHandler.checkConflicts(Trigger.new);
    }
}