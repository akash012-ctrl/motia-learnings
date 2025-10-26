import { ApiRouteConfig, Handlers } from "motia";

// step 1:
// accept channel name and email to start the workflow

export const config: ApiRouteConfig = {
    name: "submitChannel",
    type: "api",
    path: "/submit",
    method: "POST",
    emits: ["yt.submit"],
};

interface SubmitRequest {
    channel: string;
    email: string;
}
export const handler: Handlers["submitChannel"] = async (
    req: any,
    { emit, logger, state }: any
) => {
    try {
        logger.info("Recieved Submission Request: ", { body: req.body });
        const { channel, email } = req.body as SubmitRequest;

        if (!channel || !email) {
            return {
                status: 400,
                body: {
                    error: "Missing Required fields channel or email",
                },
            };
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(String(email).trim())) {
            return {
                status: 400,
                body: {
                    error: "Invalid email address",
                },
            };
        }
        const jobId = `job_${Date.now()}_${Math.random()
            .toString(36)
            .substr(2, 9)}`;

        await state.set(`job: ${jobId}`, {
            jobId,
            channel,
            email,
            status: "queued",
            createdAt: new Date().toISOString(),
        });
        logger.info('Job Created: ', { jobId, channel, email });
        await emit({
            topic: "yt.submit",
            data: {
                jobId,
                channel,
                email
            }
        });
        return {
            status: 202,
            body: {
                success: true,
                jobId,
                message: "your request has been queued. you will get an email soon with improved suggestion for your youtube videos",
            },
        };
    } catch (error: any) {
        logger.error("error in submission handler: ", { error: error.message });
        return {
            status: 500,
            body: {
                error: "Internal server Error",
            },
        };
    }
};
