# Tutorial: Agent-agnostic project and data management (hackathon template)

**Speakers:** Sebastian Esser and Luca Bettermann (TU Munich)  
**Event:** 4TU/14UAS x EC³ Winter School on Digital Built Environment, Eindhoven, 8 Dec 2026  
**Source:** Voice 261208_164517.m4a (~64 min)  
**Template:** https://github.com/luca-bettermann/hackathon-template

> Auto-generated with Whisper (small.en). I corrected some proper names and technical terms, but other words may still be misheard. Long silences during the live demo are skipped. From about 62:37 the recording captures a Team 1 discussion rather than the speakers; those speakers are not identified.

---

[00:00] It's really a pleasure that we are allowed to be here and to give this first exercise for hackathon tutorial or whatever you want to call that.  
[00:09] Maybe let's quickly introduce ourselves. My name is Sebastian Esser. I'm a postdoctoral researcher in Munich, Germany.  
[00:18] My main field of research is actually about all semantic modeling and using all kinds of digital representations for different use cases.  
[00:27] And while I'm here together with Luca, can you introduce yourself, I guess?  
[00:33] So yeah, my name is Luca. I'm a PhD student at TUM, together with Sebastian.  
[00:39] And my field of research is more in digital fabrication, cyber-physical systems, and predictive manufacturing.  
[00:47] And with this, I'll turn it back to you.  
[00:50] Yes, so what you want to cover in the session is actually already on the slide.  
[00:55] So it's an introduction to agent-agnostic project, and data management.  
[00:59] And well, let's get it started. It's going to be a mix of more theoretical, conceptual things,  
[01:06] but also a lot of stuff that you can actually follow us along on your own machines.  
[01:11] For your information, if you want to follow the slides,  
[01:14] see a couple of animations and additional material, you can already scan this QR code,  
[01:18] which brings you to a PowerPoint web edition where you can already find these sites,  
[01:24] but we also happen to share them later on, if the end.  
[01:29] So maybe to start this talk, this is a bit of an overview of basteries that came to my mind when Katarina asked us about,  
[01:37] hey, could you come to Eindhoven and give us some hands-on tutorial on artificial intelligence and construction?  
[01:44] And you see, while it's really broad, there are many topics,  
[01:48] and I guess each of these topics could easily fill 90 minutes,  
[01:53] or maybe even a full semester run with, I don't know, 13 weeks of lectures.  
[01:57] So while we asked ourselves what could we do, and while we said, okay,  
[02:03] I think we thought the most beneficial thing for you also for this hackathon would be  
[02:08] to speak a bit about how to use LLM technology within a hackathon setup  
[02:14] to not just create a whole mess of data, but actually share a account for the situation that you were in,  
[02:21] namely that you were in a team, that you worked together with people you may have seen today the first time in your life,  
[02:30] and then you also confronted with a task or a challenge that potentially might not be the most convenient topic  
[02:37] for you given your current background or your field of study and so on and so forth.  
[02:42] So that's what we tried to accommodate for, and, well, to simplify the problem is that, of course,  
[02:49] we have access to LLM technology where you can say, okay, we type a question into any kind of chatbot  
[02:56] and while the chatbot will generate us an answer, it can be a short answer,  
[03:00] but it can be also something very comprehensive.  
[03:03] And then the question is, okay, what can we do with this answer?  
[03:06] And, well, especially in the setup that we are discussing within these three weeks now,  
[03:12] well, you can create a lot of answers, but these answers are somewhat disconnected,  
[03:17] and the problem gets even more complex if you actually consider that it actually should collaborate with your teammates.  
[03:24] So, well, to actually avoid certain problems, we could actually say, okay,  
[03:31] a better choice would be to say, okay, we're not undoubtedly asking a model,  
[03:35] but we actually defined the tasks.  
[03:38] I mean, that's a natural thing, and, well, usually you should also do that  
[03:42] while just working on a human-based collaboration, but even more for agenda workflows,  
[03:48] it can help you to define clearly what you want, even with criteria on saying, okay,  
[03:54] this needs to be reached until I consider this task as being completed or as being done,  
[03:59] then forwarding this to the agent and saying, okay, what is the content,  
[04:03] what is the information that is being available, how can you solve this task,  
[04:07] or what is actually the problem that needs to be solved in a specific task.  
[04:11] Then to also, well, check if the task, or the result that you're producing,  
[04:16] or the agent produces for you, is actually solving what you were asking for,  
[04:20] also in an engineering point of view, so not only saying, okay,  
[04:24] there is some kind of artifact being generated, but also,  
[04:27] does the artifact actually mean what you want,  
[04:29] and then to also clearly label what you have achieved with that.  
[04:34] So, to introduce the session, that's essentially what you can learn today  
[04:38] or what we want to present to you within the next maybe 60 minutes or something like that,  
[04:43] which is a way how to handle this complexity, to handle this problem,  
[04:48] and also a practical way of how you can apply this to your project work,  
[04:53] that you can actually use a generic workflow,  
[04:56] but actually while orchestrated and while incorporated,  
[05:00] into what you actually do in your team anyways.  
[05:04] So, well, to follow up with that, we can say, what can agents do and what can't,  
[05:09] what they can't, well, of course, they can read a lot of data,  
[05:12] they can produce a lot of data, if you ask them something,  
[05:15] they will give you an answer, they can run commands,  
[05:18] they can also autonomously explore, I don't know,  
[05:20] they give a data set or produce a synthetic data set,  
[05:23] but even more importantly, there is a couple of facts what they can't do,  
[05:28] and that's essentially, remember in the last session,  
[05:30] so of course, if it's the same thread, it might be possible,  
[05:33] but once you have multiple threads, also across different machines,  
[05:38] well, that gets really nasty and tricky to actually, well,  
[05:42] transfer the necessary information to other sessions,  
[05:46] it can definitely not know what you actually meant,  
[05:49] so it can only reason about what you explicitly stated,  
[05:52] and well, even more importantly, the hackathon setup,  
[05:55] you also have teammates that have ideas, that have visions,  
[05:58] that may also identify problems,  
[06:00] and this is again something that you should kind of streamline  
[06:03] within your team, that you're not running into a lot of data  
[06:07] that is pretty much unusable for it.  
[06:10] So again, quick summary of this slide is,  
[06:13] what we want to do is to give the agents some rules,  
[06:16] some memory, and some clear task management,  
[06:19] that you can actually interact with the agents,  
[06:21] but that you can also interact with in your hackathon team,  
[06:25] well, in a seamless and straightforward fashion.  
[06:28] And how we do that, that's actually something that Luca is now introducing,  
[06:32] followed by, well, a hands-on session as we do this.  
[06:37] Okay, so let's look at the situation that we're in,  
[06:42] in a bit more structured way.  
[06:44] So the most simple scenario is that you are one person,  
[06:49] you don't work with agents, so this is manageable,  
[06:53] you know where everything is, everything's in your head,  
[06:55] and you put some things down, but yeah,  
[06:57] this is not really, nobody's in this situation anymore today.  
[07:02] So then we have a couple of X's,  
[07:05] so we can add people to our team.  
[07:09] So now we have a team of people,  
[07:11] and now we start to have context silos.  
[07:15] So what one person knows of the state with that person,  
[07:19] and we need some way of sharing that information.  
[07:22] That is nothing new, this is always working in teams,  
[07:25] every company deals with this.  
[07:27] So this is more or less a solved problem, I would say,  
[07:32] or one that we know how to address.  
[07:34] But now we have the second X's,  
[07:37] where we now also add agents to the situation.  
[07:40] So for one person with agents, we start creating an intent gap.  
[07:45] So now often the agents needs to guess what you meant,  
[07:49] and this is where a lot of frustration comes from  
[07:52] when you work with agents.  
[07:53] I'm sure all of you have been in that situation.  
[07:56] You prompt your agents, you give it a task,  
[07:58] and then it creates something, but it's not exactly what you wanted,  
[08:01] because there is context missing.  
[08:04] And the fourth case is when we have a team of multiple people,  
[08:09] multiple agents, all working together on one single project.  
[08:14] So this is the hardest case,  
[08:17] and that is the case that you are in right now.  
[08:21] So you have many silos,  
[08:23] you have an intent that is drifting in many places,  
[08:27] and somehow we have to align that everybody and every agent  
[08:32] is kind of working towards a single without drifting apart.  
[08:36] So this is kind of the situation that we try to give you  
[08:40] the framework for how to address this.  
[08:43] Okay, so for the context silos,  
[08:47] we need a single and shared source of truth,  
[08:51] so that every fact has one home,  
[08:53] and that everybody can reach.  
[08:55] So this could be different.  
[08:57] So this can be a shared code base,  
[08:59] very recommended, of course.  
[09:02] It can be a shared knowledge base,  
[09:04] something like a wiki.  
[09:06] It can be a shared task management tool.  
[09:13] All of these things are working towards this context silos.  
[09:18] And then we have the intent gap,  
[09:21] and here we need an explicit and verifiable intent  
[09:24] that is explicitly stated,  
[09:26] so the agents actually know how to validate it  
[09:30] and you also know or your team knows  
[09:32] what you try to achieve here.  
[09:35] And then one additional problem that arises often  
[09:39] when you work with agents is that you start to create  
[09:42] graveyards over time,  
[09:44] which is just something that naturally happens  
[09:47] when you don't have a very well-set-up question.  
[09:50] It's that the agents produce content  
[09:53] and they don't clean up their content,  
[09:55] because not all of the content always needs to stay.  
[09:58] Maybe it's temporary files,  
[10:00] maybe it's older versions,  
[10:02] maybe it's the older pipeline,  
[10:04] and we have to do one,  
[10:06] and these just stay behind,  
[10:08] and your code base starts to explode,  
[10:10] or your documentation base starts to explode,  
[10:12] and you lose oversight,  
[10:14] and it will also be hard for teammates  
[10:17] or for other agents to now explore when you try to.  
[10:21] So, yeah, I guess most of you have been in contact  
[10:24] with one or multiple of these or all of them here,  
[10:27] and now let's have a quick look  
[10:30] at how we try to create a framework,  
[10:33] how to address these problems.  
[10:35] Okay, so here we have a workflow environment  
[10:39] or an ecosystem that's both for people and for agents.  
[10:43] So we have a couple of buckets here.  
[10:46] We have an instructions bucket  
[10:48] that basically tells you how work is done.  
[10:51] So this also grows with your team.  
[10:54] Everybody has their own preferences,  
[10:56] but you want to have a shared way of doing things  
[11:00] between people and between agents.  
[11:03] Then we have a knowledge bucket.  
[11:05] So this is the shared long-term memory  
[11:07] or all the information that is persistent,  
[11:10] that is evergreen.  
[11:12] It can change.  
[11:13] That doesn't mean it's set in stone,  
[11:15] but this is basically what you want to keep.  
[11:19] Then we have the tasks bucket,  
[11:23] which is a transient bucket,  
[11:25] as you can see with these dashed lines.  
[11:27] So this is where the thing is that you're currently working on.  
[11:30] This is where your intent is.  
[11:32] This is where you can see what other people are working on,  
[11:35] what agents are working on,  
[11:37] in what state that issue or that task is currently in.  
[11:42] By nature, this is more transient.  
[11:46] This is evolving,  
[11:47] and this is what we need to make sure that it's being cleaned up.  
[11:51] Because otherwise, you create these graveyards.  
[11:54] In the third bucket, we have the code or the product,  
[11:59] which obviously is also evolving over time.  
[12:02] That is similar to the knowledge.  
[12:06] Some of the things you want to keep,  
[12:08] that you want to work on,  
[12:09] that's your ultimate intent.  
[12:12] Now, between all of these buckets,  
[12:14] we have connections,  
[12:18] and we will look into how we can now move information  
[12:21] between these in a very structured way.  
[12:27] Let's start with the instructions part.  
[12:30] Here, this is what you usually will understand as your harness,  
[12:33] your agentic harness.  
[12:35] This is where you have specific information about your project,  
[12:40] or general information about your team,  
[12:42] about some of your preferences,  
[12:44] what is your tech stack,  
[12:46] what tools do you use,  
[12:48] so that whoever enters the project immediately knows  
[12:52] how you work within that project  
[12:54] and what the overall context of the project is.  
[12:57] This is true for both people and for agents.  
[13:02] This also can evolve over time.  
[13:06] When you figure out the workflow,  
[13:08] so you have a feeling that you want to change something,  
[13:11] you can, of course, this can also evolve.  
[13:16] Now, for the knowledge bucket,  
[13:18] I already talked about it a bit.  
[13:20] It's basically your shared long-term memory,  
[13:23] and you can imagine this as a wiki.  
[13:26] The tricky part here is how to keep it shared  
[13:31] without conflict.  
[13:34] We will look in a bit at how we can address this.  
[13:37] Then we have the tasks, the transfer working memory.  
[13:42] This is your task manager, basically.  
[13:45] So you want to have a tool here  
[13:47] that allows you to continuously operate  
[13:50] without creating these graveyardss  
[13:52] and having a lot of transparency  
[13:54] and to have the intent on what you want to be doing  
[13:58] and a way of also figuring out  
[14:02] what is the endpoint of that task.  
[14:04] So what is your acceptance criteria?  
[14:06] That's a very, very important point here.  
[14:09] And then finally, you have to code the product version  
[14:15] because it's shared.  
[14:17] So, yeah, I think I don't have to spend a lot of time here.  
[14:20] But one important part is also  
[14:22] sometimes you have to figure out  
[14:24] where does documentation belong.  
[14:27] Often it belongs in the code base.  
[14:29] Sometimes it belongs in the wiki.  
[14:31] And that's something that also can be defined  
[14:36] on a project level or on a team level,  
[14:39] but that's also something to think about,  
[14:41] that the knowledge doesn't necessarily only sit in one place.  
[14:45] So you always have it centralized where it's needed.  
[14:48] That could be the code base.  
[14:50] Okay, so let's start looking at some of these connections.  
[14:55] So each and one of these arrows is basically a skill  
[14:59] that can be invoked.  
[15:01] And that can be done by either an agent or by a person.  
[15:05] So when we want to move from knowledge to a task,  
[15:10] that skill here is called scoping, or scope.  
[15:13] And here this is probably the most crucial one,  
[15:16] because here you want to clearly define  
[15:18] what your design intent is.  
[15:21] So with the skill, basically you get,  
[15:24] it's called Grilled,  
[15:26] you get Grilled on the general thing  
[15:29] that you want to implement,  
[15:31] and it will be really narrowed down  
[15:33] to the specific intent of yours.  
[15:35] So that we close this context gap.  
[15:38] And then we basically define this as a task  
[15:42] or a set of tasks within your transient working memory.  
[15:47] Once that is defined,  
[15:49] this can be assigned to a person or to an agent.  
[15:55] And then we move into the implementation phase.  
[15:58] And here what's also important is that we know  
[16:02] when the task is done.  
[16:04] So we need to clearly define acceptance criterias.  
[16:07] So the scoping is so important.  
[16:09] And then we can implement that part.  
[16:12] And then part of the implementation is also  
[16:15] that we have to verify.  
[16:17] So this is important that we give ourselves  
[16:20] and the agents basically eyes  
[16:23] that they can see what they are doing.  
[16:25] Because they don't always are able to infer  
[16:27] from the code that they write  
[16:29] that that really is the outcome that wants to be achieved.  
[16:32] Especially when we go into visual things, into plots, and so on.  
[16:36] It's really helpful for them to see the outcome  
[16:39] in order to improve what they are working on.  
[16:43] And that verifying also comes from the acceptance criteria.  
[16:49] So depending what your acceptance criteria is,  
[16:52] you might need different verifiers.  
[16:55] For example, if you want to have a plot  
[16:58] that looks a certain way,  
[17:00] that needs to be part of the acceptance criteria.  
[17:02] So the implementation agent knows  
[17:05] to first create this plot.  
[17:06] So it can verify the work it's doing.  
[17:09] And then also, of course,  
[17:10] this can be verified by the person later,  
[17:14] which is the closing skill.  
[17:17] Maybe one more thing to mention in the implementation skill  
[17:23] is that once we implement,  
[17:25] is that every single issue should be on a separate branch.  
[17:29] Because if you work on a team,  
[17:31] otherwise you get a lot of conflict.  
[17:33] So this is also just a convenience to follow  
[17:38] in order to make sure that there's no conflict  
[17:41] between the different issues that we're working on.  
[17:43] So it's a very good rule to have per issue.  
[17:45] You have one branch, one fresh session,  
[17:47] and the checks are agreed to for building this.  
[17:50] Okay, then we go into our verify loops,  
[17:54] and then we can close the issue.  
[17:59] So we go back from the code, back to the task,  
[18:02] and this is where we merge our branch.  
[18:05] So we can look at the plots that have been produced  
[18:08] or the tests that have been checked,  
[18:10] and we can say, okay, we can now verify  
[18:13] that this task is done,  
[18:15] and we close it now by merging the branch  
[18:17] and by setting the ticket in the tasks manager  
[18:22] as being done.  
[18:24] So this is how we move back from the code  
[18:26] into our transient memory.  
[18:28] And then finally, we have our promote step.  
[18:33] So I mentioned before that here in the tasks,  
[18:36] we don't want to keep all of that information.  
[18:39] Some of that information we might want to keep.  
[18:42] So some findings that we have while we did this task,  
[18:45] and this is why we have a promotion step.  
[18:49] So when we close a ticket,  
[18:51] we want to look into what is relevant here  
[18:54] to keeping within our shared long-term memory.  
[18:58] And then once we promote,  
[19:00] we move that information that we want to keep.  
[19:02] We share it with all of our agents  
[19:05] and all of our teammates,  
[19:07] and then we can really clean up that issue, that task,  
[19:10] because now we have kept everything that we needed to keep.  
[19:13] The code is here, the findings are here,  
[19:16] and everything in between can now be archived  
[19:19] or be deleted.  
[19:25] And then, very important, for our instructions,  
[19:28] after we did one of these iterations,  
[19:31] we might have some findings, some workflows,  
[19:34] and we figure out, ah, that didn't work well for us,  
[19:37] or we want to work in a different way,  
[19:39] or we want to switch over to,  
[19:41] and this is what the retro skill is for.  
[19:43] Where the agent then guides you through  
[19:46] basically a retrospective of what has happened in the session,  
[19:49] what could be improved,  
[19:51] and then this can be directly implemented in the harness.  
[19:55] So any of these arrows could be adjusted,  
[19:58] any of the main principles could be adjusted,  
[20:01] that you have in your instructions,  
[20:03] and you basically start to merge that harness  
[20:07] towards the preferences of your teeth.  
[20:10] And that doesn't mean that it just gets bigger and bigger and bigger,  
[20:13] but that you start to just figure out what works,  
[20:16] what doesn't work for your scope,  
[20:19] or for whatever you're trying to achieve.  
[20:24] So that's the overall ecosystem,  
[20:28] and now we need to fill these buckets with some tools  
[20:32] in order to implement them.  
[20:34] So the instructions bucket usually is defined by the AGENTS.md file,  
[20:39] which gives the overall context of your project  
[20:42] and your tech stack and your tools and so on,  
[20:45] and then we have the skills that can then be used by the agents.  
[20:48] And if you want to do one of these steps manually,  
[20:51] the skills can also drive to humans or to people.  
[20:54] You can also yourself follow that skill  
[20:57] to make sure everybody works in the same way.  
[21:00] So that's usually how the instructions bucket is defined.  
[21:05] Then we have our knowledge base.  
[21:08] This, in the end, is basically just a folder with markdown files,  
[21:13] and then there's a way, there's a tool called Obsidian,  
[21:16] a lot of you might be familiar with it,  
[21:18] that basically visualizes that folder and creates a graph from it.  
[21:24] So now you can start linking your knowledge between another.  
[21:30] So every file has basically an ID that can be linked to it,  
[21:35] and now instead of just having a set of files and folders and so on,  
[21:40] you can create a graph, which is much more efficient  
[21:44] to navigate for agents but also for people,  
[21:47] because you can navigate between these files  
[21:49] and jump to whatever you need to jump to based on where you are right now.  
[21:55] Then we have a task manager.  
[21:58] So here, of course, there's a lot of different solutions.  
[22:02] We propose that you could use Linear,  
[22:05] it's just a task manager that is cloud-based,  
[22:08] so everything is always synced.  
[22:10] That means we also move this part out of Git,  
[22:14] because it's a bit annoying sometimes to always make sure  
[22:17] in the Git repo all of the tasks and so on are up to date  
[22:21] and you need to pull that push around.  
[22:23] So that's why a cloud-based solution here is really beneficial.  
[22:27] Of course, you can use whatever you want,  
[22:29] but that would be a starting point to use Linear,  
[22:31] and it has a nice MCP that the agents can interact with  
[22:35] and start creating tasks and moving them into different steps  
[22:39] and so on.  
[22:40] Then, of course, for the code, yeah, the Git and GitHub.  
[22:45] I guess that is more or less clear.  
[22:47] Okay, so we have created a template for this  
[22:54] that you can download, that you can clone  
[22:57] and start directly working on.  
[22:59] And let me go back one step.  
[23:02] Actually, so in this template, the idea is that we have one repo  
[23:07] that contains all of the buckets except the transient network.  
[23:12] And yeah, if you want to work on very large projects,  
[23:15] maybe that's not the best way of doing it.  
[23:17] Maybe you want to separate the documentation and the code  
[23:20] into different repositories,  
[23:23] but we thought for this hackathon it might be useful  
[23:26] to have one repo where you have all of the information that is needed.  
[23:30] So that's why we created this hackathon template.  
[23:34] We can quickly go through the files that we have here.  
[23:37] So we have the .agents and skills file where we have our core skills.  
[23:42] So we have the scope, the implement, verify those, promote, and retro skills.  
[23:47] Then we also have the .claude/skills  
[23:50] because Claude has their own folders of access and keys.  
[23:54] And here we just directly link to the agent skills files.  
[23:59] So, of course, we always want to have only one implementation.  
[24:02] So we never want to have duplicate information anywhere.  
[24:05] Then same thing for the AGENTS.md file.  
[24:08] These are our main instructions.  
[24:10] The CLAUDE.md file just directly links to it.  
[24:12] So we don't have the information twice.  
[24:15] Then we have the docs folder.  
[24:17] This is for the knowledge bucket.  
[24:20] We have the source folder for codes.  
[24:23] And then we have the data folder where you can add your data sets.  
[24:27] And if it's a bit larger, you should probably use Git LFS here.  
[24:31] Which is a more efficient data support.  
[24:34] It's like a good way of storing data.  
[24:37] And then I get it more.  
[24:39] So we don't...  
[24:41] Yeah, there might be some...  
[24:43] For example, in the docs, you might have a personal folder  
[24:46] where you have your personal notes that you don't directly want to share.  
[24:49] And then you can move them into the knowledge base  
[24:52] whenever your notes are ready to be shared.  
[24:56] So this is the general template.  
[24:58] How to use this template.  
[25:01] So you find it on my GitHub.  
[25:04] luca-bettermann/hackathon-template.  
[25:10] And then you basically can just click here, use this template.  
[25:14] And then you create your own repository.  
[25:16] So it's completely decoupled  
[25:18] and you can basically make it your own throughout this project.  
[25:22] And you only need one of these for each team.  
[25:25] So we will propose that one person on each team  
[25:30] picks up this button and sets up the repository.  
[25:35] Here you pause here for a minute.  
[25:37] So if my notes want to follow,  
[25:39] you can easily grab or catch this template right away.  
[25:44] I mean, look at that.  
[25:46] Well, of course, for the matter of the hackathon,  
[25:49] you would only use one template,  
[25:51] one project being instantiated from this template.  
[25:54] But for the hands-on session that we are going to present here,  
[25:57] of course, you're also invited to just pull it yourself  
[26:00] in like a personal folder.  
[26:03] What we want to do in the next couple of minutes  
[26:06] is actually that we want to guide you through  
[26:08] all the skills and all the setups  
[26:10] in a real sample project,  
[26:13] which will not be as big as what you want to build  
[26:16] in a hackathon, just to demonstrate all the principles  
[26:19] that we have prepared for you.  
[26:22] So if you want to look out the template,  
[26:25] create your own project,  
[26:28] run your git clone command,  
[26:31] and just bring it onto your machine,  
[26:34] such that any agent of your choice  
[26:37] can actually operate from this.  
[26:42] If you have any questions or anything that you work with git,  
[26:45] or you're not yet super fluid with git,  
[26:48] just raise your arm.  
[26:49] I mean, we have two persons speaking here,  
[26:52] but actually it's also that we just help you out immediately  
[26:56] and use the time that we have together in this session.  
[27:00] Yeah, and maybe the general idea of  
[27:04] how you would set this up with your agent  
[27:07] is you have your template,  
[27:09] and then you can start your agent session  
[27:11] just directly in this root folder.  
[27:14] So the agent already has the context  
[27:17] for everything that is needed.  
[27:19] So that's the place where you would then  
[27:21] start your agent session.  
[27:23] And of course, with the retro skill,  
[27:27] you can adjust this harness to whatever suits you.  
[27:31] So this is just like a starting proposal,  
[27:34] and then it's supposed to evolve with you  
[27:36] or with your team over time.  
[27:38] Or if you have your own workflows,  
[27:40] that's of course completely fine,  
[27:42] but we wanted to give you a starting point as a team  
[27:45] so you don't spend the first two hours  
[27:48] on figuring out how to work with you.  
[27:58] Yeah, and if you have questions, just raise your hand.  
[28:55] While clothing, I would actually spend maybe a few more words  
[28:59] on handling the knowledge box  
[29:02] or the docs bucket that is already prepared here.  
[29:07] As Hugo already indicated,  
[29:09] well, of course there might be smarter ways  
[29:12] for really big projects,  
[29:13] but we kind of anticipate  
[29:16] or we try to anticipate the situation  
[29:18] where you may be confronted tonight or tomorrow.  
[29:21] And I guess it's likely that it looks somehow like this,  
[29:25] that every teammate brings some kind of data,  
[29:29] may know about a couple of, I don't know, research papers  
[29:32] that are flying around maybe as a PDF.  
[29:35] There might be some data,  
[29:37] or data sets as a CSV file,  
[29:40] or there might be some plots that you want to adopt to,  
[29:43] or I don't know, some city-GML-related data,  
[29:47] or maybe already some kind of brainstorming documents  
[29:50] that you could create, again, as a markdown file.  
[29:54] You can't manage with an obsidian or VS Code any other tool.  
[29:58] And that's pretty much like a fairly chaotic situation.  
[30:02] So what this entire harness should also help you with  
[30:06] is essentially to sort these things out a bit.  
[30:09] If you say, well, there is a bit of knowledge  
[30:12] where you can say this is fairly static,  
[30:15] so it might evolve in terms of, okay,  
[30:17] we have more items to it, so there might be  
[30:19] more research papers, there might be more documentation  
[30:22] that you find about existing tooling.  
[30:25] But there is also the part that  
[30:27] well, it evolves with your project.  
[30:29] And while both things should go actually  
[30:32] into this knowledge packet or in the docs folder,  
[30:35] that you can say, okay, this is really the place  
[30:38] where you document the human consumable content  
[30:41] about what you're doing,  
[30:43] and essentially for the evolving part,  
[30:45] this can be, of course, mainly markdown files again.  
[30:48] But it can be, of course, also some plots  
[30:51] or some results where you say, okay,  
[30:53] this was now a minus zone that we kind of want to freeze,  
[30:56] which then also acts as preliminary information  
[31:00] for the subsequent steps.  
[31:03] Speaking of that, we would actually directly jump  
[31:07] into a hands-on session overview,  
[31:09] and you're already in the process of cloning it.  
[31:12] What we want to build together,  
[31:14] or what we want to demonstrate,  
[31:16] is actually a very simple problem.  
[31:18] I mean, we could also do programming by hand for this,  
[31:21] but we thought, okay, what about having some kind of  
[31:25] dashboard that just checks the metadata  
[31:28] for the next three days?  
[31:30] And that's, like, construction managers understand  
[31:34] with certain activities like improving concrete  
[31:39] or actually impossible, given the temperature conditions  
[31:42] and the working time every day.  
[31:45] So what we want to build is actually some kind of web page  
[31:49] using a dedicated framework.  
[31:51] So we decided already, technically,  
[31:53] that we want to go with Streamlit,  
[31:55] which is a Python package,  
[31:57] to orchestrate all the components that we want to render.  
[32:01] We already decided a bit about where data should be stored,  
[32:06] so we want to have, like, some kind of CSV table  
[32:09] that can also be manually edited to enter additional sites.  
[32:15] We want to fetch the better data from an open API,  
[32:18] which is called Open-Meteo forecast,  
[32:21] and, well, we want to build this in Python.  
[32:25] And that's actually the starting mission statement,  
[32:27] I would say, with which we want to now run  
[32:31] this live demo together with you.  
[32:33] We're going to show all these things on our machines.  
[32:36] We also have set up two notebooks here  
[32:39] that we can also demonstrate a bit of this collaborative workflows.  
[32:44] But, of course, as we said, you can also try it out yourself.  
[32:50] Yes, maybe let's start with having a look  
[32:54] into the clone folder.  
[32:57] Sorry, I'm just leaving this.  
[33:00] So, what we did in preparation was essentially  
[33:03] that we used a template that you just cloned,  
[33:07] and, well, in my case, I already brought it into VS Code,  
[33:13] so I just used this as my ID to go.  
[33:17] Of course, if you run, I don't know, a codecs application,  
[33:22] or if you have Claude Code as the UI on your machine,  
[33:26] I mean, that's something you'll publish later as well,  
[33:29] or if you have, like, Antigravity CLI,  
[33:32] or also the desktop version, well, that's totally fine.  
[33:36] But that's pretty much what we just cloned.  
[33:38] If you see here, it's actually all the information  
[33:41] that we already showed on the slides.  
[33:43] We have the box folder, but that is actually the structure  
[34:06] that is already there.  
[34:08] I don't know if you want to show it in Claude Code  
[34:11] right away, if we see that.  
[34:13] Well, yeah, I mean, basically, in Claude Code,  
[34:26] you basically just open the folder, as you can see here.  
[34:29] I have a session, and here I can now just start talking  
[34:33] to the agent, for example.  
[34:36] Yeah, the agent has access to everything,  
[34:51] and now we can start basically setting up our mission statement  
[34:56] so that the agent has an idea of what we tried to do.  
[35:01] So, for example, you can start with setting up,  
[35:03] okay, we're a hackathon team, and we have the element water  
[35:07] and the technology to integrate buildings and cities.  
[35:11] So that would be the first small index here  
[35:17] on the right mission of project that you can give.  
[35:19] So this is on the right, but before, yeah, right,  
[35:22] that you see is Obsidian.  
[35:24] And basically, it's a very nice workflow  
[35:27] to have both open next to each other,  
[35:29] and then you can see the documentation as produced as you go.  
[35:35] And what's also very useful, of course, with the whole setup.  
[35:39] So if you need to first set up Obsidian,  
[35:41] or you need to set up a Linear, of course,  
[35:44] you can just talk to your agent to walk you through it.  
[35:47] It's much better than if I would tell you how to do it.  
[35:51] So, yeah, that's usually very easy to implement.  
[35:55] Finally, I can show you how Linear looks like.  
[36:23] So in Linear, you can create your own team.  
[36:27] So here we have two members now, Sebastian and myself.  
[36:31] And then you have different granularities  
[36:35] where you can set up your task manager.  
[36:37] So you can have projects.  
[36:39] So here we have a project, and now we can create issues.  
[36:42] Then we add to this project, then we can assign people to it,  
[36:45] and we move from backlogged to in progress to done to archived.  
[36:51] And the agents have all of the information needed  
[36:54] to walk through this task manager.  
[36:57] So if you want, you don't have to interact with any of that.  
[37:00] You can just talk to Claude.  
[37:03] Or it's very nice to keep an overview of what is going on,  
[37:07] or you can assign your teammates to certain tasks.  
[37:10] You can even create your own tasks manually.  
[37:14] Like I said, all of these steps can be done by an agent  
[37:17] or by yourself, and it's all one ecosystem.  
[37:19] And you can work together all.  
[37:29] Any questions so far while we get the Wi-Fi sorted?  
[37:34] Maybe I can find the mission statement that we have prepared here  
[38:04] and get started.  
[38:06] Now let's start with mission.  
[38:24] So I'm going to give my agent the task that we have briefly introduced  
[38:31] so we can quickly look at it.  
[38:33] So we build a Streamlit that shows construction site managers  
[38:39] how cool they get at each of their sites across Europe  
[38:42] during working hours over the next three days.  
[38:45] And sites are a list in beta, slash sites.csv,  
[38:49] city, latitude, longitude, enter by hand.  
[38:52] Siteless task on task Linear is about filling data sites on CSV.  
[38:57] So basically we give it some initial things to work on.  
[39:02] Then weather comes live from Open-Meteo forecast API.  
[39:06] Hourly temperature increased in each site's local time.  
[39:11] Expander on the main styling element and streamlit location.  
[39:15] That's one.  
[39:16] Inside the expander, show the city name and the temperature of the next three days.  
[39:26] And then the stack is Python 3.12.  
[39:30] And the UB setup, streamlit, run locally, Open-Meteo forecast and streamlit conventions.  
[39:36] The project is done when a site manager wants a dashboard.  
[39:40] Okay, so now let's see in Obsidian.  
[39:44] So we have here already now our initial project.  
[39:49] And we can also check in VS Code.  
[39:52] Yeah, sure.  
[39:59] So Obsidian is just a way of visualizing.  
[40:03] So you can install it. It's going to help you.  
[40:08] It's going to be easier, but you're not forced to use this.  
[40:11] So in the end, all you have is you have markdown files in the documentation folder.  
[40:18] And you can fully work with that.  
[40:21] Just in Obsidian, you get this backlinking between documents.  
[40:25] So you can kind of create a graph out of it.  
[40:27] I will show you in a bit how that exactly looks like.  
[40:30] But you can use whatever you're comfortable with.  
[40:33] This is just like a proposal.  
[40:35] But in the repo itself, all it is is code and markdown files.  
[40:39] So you can use whatever you want to use.  
[40:41] So let's move some things into Linear.  
[40:59] So first of all, we're switching now our issue tracker to Linear.  
[41:10] There's basically two options that you have in this template.  
[41:15] One is that it just works with local markdown files.  
[41:18] And the second one is that it works with Linear.  
[41:21] So we now hope that we would like to work with Linear in this example.  
[41:26] And then we can run our scoping skill in a second.  
[41:31] And also the agent constantly knows that you're working in a team environment.  
[41:40] So it's keeping everything in sync as we go.  
[41:44] And of course, once we get into actual tasks, it will create branches.  
[41:52] And also clean up these branches as we go.  
[41:54] So we can see here we have our first commits that are now being shared between the whole group within this repo.  
[42:16] OK, so mission is pushed to main.  
[42:22] Nothing is left uncommitted.  
[42:24] So we are ready for scope.  
[42:28] So here, basically, what we now want to do is return our mission statements into individual,  
[42:42] clearly defined tickets or tasks that have a specific acceptance criteria.  
[42:49] So we're now starting to set up our task management system.  
[42:54] And of course, in your case, you won't have a mission statement that has just one scope.  
[43:01] But you will have much more granular projects or individual things that you want to explore.  
[43:07] And then you scope for that particular part of what you want to do.  
[43:11] And not for the whole mission.  
[43:19] It's a bit slow because I have a lot of extra. That's not necessary.  
[43:24] So let's go to the end.  
[43:38] And also important, you can use any agent that you can work with.  
[43:42] So as mentioned before, this was set up completely agent-inmosted.  
[43:50] So hopefully everybody has access to agents.  
[43:55] But yeah, if not, you can also work with them.  
[43:59] Okay, so now we are getting grilled by our agent  
[44:05] to make sure we don't have tickets and yeah, so that the agent understands the task.  
[44:11] So we can look through this, what the agents ask us now.  
[44:16] So which three days should the next three days be today, tomorrow, the day after,  
[44:20] as calendar days, working hours window.  
[44:26] Is that something that we want to have, or do we want to have outside of working hours window,  
[44:32] which temperature should we use the air temperature, two meters above the ground.  
[44:36] So you can see, it gets really specific now to close this gap,  
[44:40] because that's what the scale is supposed to do.  
[44:43] If that's too specific for you, especially for the hackathon,  
[44:48] you might want to get quick solutions.  
[44:50] You do a quick retro, you say, hey, please decide some of these things by yourself.  
[44:55] But yeah, then you open up the intent gap again.  
[44:59] So that's something you have to find out as it goes.  
[45:03] But I think the important part here is that you can start tuning this system  
[45:07] to however you want to have it.  
[45:11] So we're going to leave those up here.  
[45:14] Sounds good.  
[45:15] What the task shows.  
[45:16] Should the task show all 72 hour temperature as well, right?  
[45:19] Sure.  
[45:21] So I think for now, we just accept everything.  
[45:24] And next what's going to happen is that it's going to set up,  
[45:33] it's going to create these individual tasks in the narrative.  
[45:37] Okay, so all open decisions are settled.  
[45:42] We don't have an intent gap anymore.  
[45:47] And it gives me a quick overview.  
[45:49] And now we have our proposed tickets.  
[45:54] And it also tells, within the tickets, which is blocked by which.  
[45:58] So then you basically know which issue needs to be addressed first.  
[46:03] And only once that is settled, we can move to one that has been blocked by it.  
[46:19] That's again, if this breakdown is fine.  
[46:21] We're publishing these tickets now.  
[46:39] So let me see it.  
[46:44] And here you can see how they start appearing in our task manager.  
[46:49] So here, Claude is using the Linear MCP.  
[46:54] It's very easily set up.  
[46:56] The first thing you have to do, you have to create an account on Linear.  
[46:59] And then you just, yeah, basically you can just slash command MCP  
[47:06] and start connecting to Linear, or you just Claude is using to do it.  
[47:10] And then it will help you set this up.  
[47:15] So now we have some tasks here.  
[47:20] I can assign a few members.  
[47:25] We can look into them.  
[47:27] We have a description of what to build.  
[47:30] And we have our example strategy.  
[47:32] So this is what the agent has to verify, whatever needs to be done.  
[47:39] So then we take those tickets afterwards.  
[47:55] So let's then go with the next bill.  
[48:07] Then just give it the task.  
[48:10] You can run offline from this side for three minutes.  
[48:18] Three minutes.  
[48:19] Take the attempt and run it.  
[48:27] Okay, so the first task was to fill the site list with some cities.  
[48:39] You want to then visualize or show the temperature.  
[48:44] And in our mission statement was that we only want to use European cities.  
[48:49] So let's see if 12 has the necessary context to figure out that there is a Singapore there,  
[48:58] which does not put here to our mission statement.  
[49:03] So we can see we have a conflict here.  
[49:11] Singapore, South-East Asia.  
[49:14] So we can say, okay, well, Singapore.  
[49:21] So yeah, as you can see, it has the context needed from the whole group to figure out,  
[49:28] to make sure that these are implemented correctly.  
[49:49] Now we can look into a region.  
[49:53] It's a data, I believe.  
[50:02] So here we now have the sites.csv where we have the cities minus Singapore.  
[50:10] And we have the latitude and longitude.  
[50:13] So this is the first task.  
[50:20] And now we can close this.  
[50:23] All right, so we started a fresh agent that verified it.  
[50:35] In the skills it says that always the agent that has to verify has to start from a fresh context.  
[50:41] So we are not biased from the agent that actually implemented.  
[50:44] So it should always be two separate agents or people.  
[50:49] So you never want to verify by yourself.  
[50:56] And now we have the pull request.  
[50:59] And now I can say approve after I've checked it.  
[51:03] And now basically we went through the flow of creating a branch, implementing the task,  
[51:15] creating a PR, and now pushing this into mate and sharing it with all of our colleagues  
[51:22] while keeping Linear up-to-date.  
[51:25] If you go back to our issues here,  
[51:30] we can see this is in progress and it's about to be closed.  
[51:52] And now to speed this up, we can basically say it should just start implementing the other tasks as well.  
[52:02] Maybe even in parallel with sub-agents.  
[52:07] However, we always have to adhere to this block by.  
[52:12] So first we need to work the dashboard and then all of these are blocked on this.  
[52:20] So that's actually the next task that has to be done.  
[52:38] I've already proposed this.  
[52:40] So any questions about the workflows while we move through this task?  
[52:55] If you'd like to use it, then you need to create an account and then you can create a team  
[53:02] and then your team members have to do the same and then you get this nice preview here.  
[53:10] And the MCP is very easily set up and it will keep everything streamlined.  
[53:15] And if you already have the record cloned, you could start already experimenting a bit,  
[53:42] already type in some information that you already might know about,  
[53:47] like exactly what your hazard might be, and then you're the hackathon team.  
[53:51] And then slowly start building up the docs because that's the first thing that needs to happen,  
[53:56] is you need to build up the context and the emissions they need.  
[54:00] And from there, you can very easily then go into scoping, into notation, and exploring the solutions.  
[54:07] And as we can see here now, we have our one task that is done, fill in the site list,  
[54:33] and you're working now on the total 20 of the first work of the dashboard.  
[54:40] And once that is done, we have a lot more work to do, that we can directly start working on.  
[54:46] And then while this is working, we can also start promoting some information to our knowledge base.  
[54:52] And then after we went through these workflows, we could do a retro session,  
[54:58] where we can check, is there anything to improve on our workflows.  
[55:04] As we can see here, so the verified skill is automatically used by the agent to check its own limitations,  
[55:34] but then also to verify it from the fresh agent,  
[55:39] so that there's a fresh set of eyes that actually says, yes, this satisfies the acceptance criteria.  
[55:45] We're going to improve this and close the task.  
[56:52] So here in our code base, we already have some source code.  
[56:56] So we have our sites, we have m.py, and we have weather.py, everything very simple.  
[57:12] We already have some tests. I have one important note here as well.  
[57:16] The implement skill uses test-driven development,  
[57:21] meaning the agents always write tests first, and then use that as acceptance criteria when they implement it.  
[57:29] So for everything that has been implemented, we also get tests to make sure that the implementation satisfies this.  
[57:37] If you don't want that, you just do a retro and say,  
[57:42] I don't want to use test-driven development, let's use another workflow.  
[57:46] But this is the standard workflow right now in this case.  
[57:52] Okay, so we can continue.  
[58:21] The next two issues were unlocked.  
[58:24] I want to run these now with sub-agents, so I have my main session available so I can start promoting some knowledge  
[58:32] for what we have done to the knowledge base.  
[58:38] So now we will get two separate work trees and branches for these two separate tickets.  
[58:43] Within our local environment.  
[58:46] And then as soon as those have been verified again, they go back to name and are shared with our team.  
[58:53] Okay, that's the promote skill.  
[59:08] Let's see if there's something valuable to keep, and then we can fully close these issues.  
[59:17] So right now, the issues that have been done are still in our environment.  
[59:22] They're marked as, okay, we have finished them.  
[59:25] And once we promoted them into our knowledge base, we can archive them.  
[59:31] Because everything that we wanted to keep from these issues has already been pushed to the knowledge base.  
[59:38] Okay, so now we have some new information here.  
[60:09] So we have a couple of new pages.  
[60:12] The open matron Streamlit, where we have some information about the decisions that we took.  
[60:18] So the working hours, or some findings, and some decisions that were made.  
[60:23] And we have links here that connect to these other pages.  
[60:31] So this is the back linking in Obsidian.  
[60:34] Again, Obsidian is basically just markdown files.  
[60:37] It doesn't give you anything else.  
[60:39] The only thing is you can put a certain page in double brackets, and then you have created a link to that page.  
[60:46] That's it.  
[60:47] But it's very useful.  
[60:49] And you can also start looking into the graph view.  
[60:54] I don't find the graph view right now, but basically what is happening now with respectings is we're creating a graph of our documentation.  
[62:03] So we're creating relationships, or links, between different pages.  
[62:09] And that's going to be very useful as it falls.  
[62:12] Okay, that's how our tasks are located.  
[62:23] The fact that the top left menu opens only on the selected items is disgusting.  
[62:37] Should we incorporate multiple people using agents in this workflow?  
[62:41] Or should we just brainstorm together and then have one agent learn?  
[62:47] I was asked to ask if you have a team.  
[62:50] And then, I don't know, I did something and then I'm there without telling you.  
[62:56] There are so many blockers.  
[62:58] You cannot do tests on Q1 without testing.  
[63:01] He's putting a lot of requests.  
[63:05] I'm not telling you.  
[63:07] Just imagine.  
[63:09] Four of us are doing this in parallel.  
[63:16] I would suggest that we just brainstorm, figure out, and have one agent do stuff.  
[63:21] And then look at the outputs, refine together.  
[63:25] I think it's, I genuinely don't think of a faster way to figure it out in a few hours if we have to do this.  
[63:38] Unless we do it live, you know, in a team's call or something like that, you know,  
[63:44] one person opening and then he's just live.  
[63:50] Do you think we're also supposed to work outside of the hours that are set for this?  
[63:57] No, that's still really nice.  
[64:01] Definitely using the grill me, make the project, this entire pipeline is very good.  
[64:17] It means one device.  
