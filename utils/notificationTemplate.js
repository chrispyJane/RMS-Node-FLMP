export const notificationTemplates = {
    proposalAccepted: (freelancerId,applicationId) => ({
        user_id: freelancerId,
        title: "Proposal Accepted",
        message: "Congratulations! Your proposal has been accepted by the client.",
        type: "proposal",
        target_type: "application",
        target_id: applicationId,
        is_read: 1
    }),
    proposalRejected: (freelancerId,applicationId) => ({
        user_id: freelancerId,
        title: "Proposal Rejected",
        message: "Your proposal has been rejected by the client.",
        type: "proposal",
        target_type: "application",
        target_id: applicationId,
        is_read: 1
    }),
    newProposal: (clientId,jobId) => ({
        user_id: clientId,
        title: "New Proposal Received",
        message: "A freelancer has applied to your job posting.",
        type: "job",
        target_type: "job",
        target_id: jobId,
        is_read: 1
    }),
    newReview: (userId,reviewId) => ({
        user_id: userId,
        title: "New Review Received",
        message: "You have received a new review for your service.",
        type: "review",
        target_type: "review",
        target_id: reviewId,
        is_read: 1
    })
    // systemMessage: (userId, text = "A system update has been applied to your account.") => ({
    //     user_id: userId,
    //     title: "System Notification",
    //     message: text,
    //     type: "system",
    //     target_type: "user",
    //     target_id: reviewId,
    //     is_read: 1
    // }),
    // other: (userId, title, message) => ({
    //     user_id: userId,
    //     title,
    //     message,
    //     type: "other",
    //     is_read: 1
    // })
};


