# Keynote I – Data-Driven Buildings & Cities

**Speaker:** Hugo Ledoux (TU Delft, 3D Geoinformation group)  
**Event:** 4TU/14UAS x EC³ Winter School on Digital Built Environment, Eindhoven, 8 Dec 2026  
**Source:** DataDrivenBuildings.m4a (49:29)

> Auto-generated with Whisper (small.en). I corrected some proper names and technical terms, but other words may still be misheard. Q&A speakers from the audience are not identified. Timestamps are mm:ss.

---

[00:00] I won't take more time, Hugo, it's great to have you.  
[00:06] Thank you, thank you for the invitation and for the introduction.  
[00:09] So I'm Hugo Ledoux, and I'm going to speak about 3D city modeling,  
[00:16] and I'm going to introduce the work of my group,  
[00:19] so many things that I'm speaking about today is not only my work,  
[00:22] but the work of my group at large.  
[00:25] I work at TU Delft, and I lead the 3D geoinformation group.  
[00:31] Let me start with a nice, something I did this morning while I was drinking my coffee.  
[00:37] I went and I looked at where I was going today,  
[00:40] so the 3D map, that's the apple, 3D map,  
[00:43] so if you go to apple map, if you have a packet, if you have a map.  
[00:47] If you activate the 3D and the texture, then you can see this.  
[00:53] It looks very nice, you have a lot of details, you can see every tree,  
[00:57] every car, if we zoom in a bit further, you can see inside the stadium,  
[01:01] you can see the chairs, you can see a lot of details,  
[01:05] but now some of them are a bit less nice.  
[01:08] You can zoom in more than that, that was a maximum, I could zoom in.  
[01:12] But you get a lot of details, you can see what's happening in the city almost.  
[01:17] And as someone who deals with 3D city model,  
[01:21] this is what I'm competing with, let's say.  
[01:24] When I describe my work to my family, to my parents, to my neighbors,  
[01:29] then when they think of a 3D map, they think of this.  
[01:33] But as we're going to see later, a kind of map that we're using  
[01:36] are wildly different than that, and way less nice, there's a reason,  
[01:40] but we're still competing against this,  
[01:43] and this is useful for some application, but very unhandy for a lot of application,  
[01:48] and this is what I would like to speak about today.  
[01:52] What you just saw now, this is called a textured mesh,  
[01:55] so basically this is just a map that was created by flying an airplane  
[01:59] or helicopter that has cameras.  
[02:01] We take many photos from every portion of you,  
[02:04] and we reconstruct a mesh, so a textured set of triangles that have a texture.  
[02:11] It looks nice, we reconstruct everything.  
[02:15] The problem is, this is a bit dumb,  
[02:18] in the sense that we humans can count the number of buildings.  
[02:22] If I ask you now how many buildings are there, you can go,  
[02:25] you can certainly count them.  
[02:27] If I ask you how many cars are there, you could spot them.  
[02:31] If I say, if I'm at that window there, I want to see something else,  
[02:35] what do I see from that window? You could do it.  
[02:39] But if you ask a computer, you give that data set.  
[02:42] The data set is open.  
[02:44] This is a 3D mesh, a textured mesh of Helsinki in Finland,  
[02:48] that was created automatically.  
[02:50] So the city just flew over the city,  
[02:53] the news and algorithm, dense matching of images,  
[02:56] they reconstructed their textured mesh, and it's online.  
[03:00] You can go download it.  
[03:03] But what I was saying is that it's only a set of triangles  
[03:06] to which there's a texture attached to it.  
[03:08] There's no more intelligence, no more semantics,  
[03:11] there's nothing that can be needed to that data set.  
[03:15] This means that if you ask a computer,  
[03:17] count the number of buildings, the computer says,  
[03:20] you know, it's possible if there's better algorithms,  
[03:24] but just as is, it's very complicated.  
[03:27] And there is simple task like,  
[03:30] what do I see from a given window?  
[03:33] Which buildings do I see? Do I see trees?  
[03:36] It's not very easy to do because you don't know it's a window.  
[03:39] The window is not something that exists,  
[03:41] there's only triangles to which there's a texture.  
[03:47] So what we're trying to do when we say we do 3D city modeling,  
[03:51] and we do 3D models for the city,  
[03:54] but we would like these models to be used for different applications.  
[03:58] So what we do is we do what we call semantic 3D city modeling,  
[04:02] is that we take a city and we decompose it  
[04:05] into objects that we deem important for different applications.  
[04:09] So for your hackathon, you're going to have some objects,  
[04:13] maybe that you find interesting, maybe buildings,  
[04:15] maybe cars, maybe trees, maybe all of them, I don't know.  
[04:19] But what we do is that we say,  
[04:21] we have a city and then we decompose it into objects,  
[04:24] so buildings, as I said, cars, roads, trees, and so on.  
[04:29] So you're just decomposing it.  
[04:31] And you can continue, if you have a building,  
[04:33] you could also continue and say,  
[04:35] this building has a roof, this building has a facade,  
[04:38] and then this facade has a window, has a door,  
[04:42] or the roof also will have a door, a chimney, and so on.  
[04:46] So you're basically labeling, semantically,  
[04:49] all the possible objects that are of interest to you.  
[04:54] And if you do that only for buildings,  
[04:57] then you end up with buildings that are deemed to be pretty useful  
[05:01] in several applications.  
[05:03] So what you do is you have a building,  
[05:05] and let's say this building has an extension  
[05:07] like the one at the bottom left here,  
[05:09] you built an extension five years ago.  
[05:11] Then you can see that you have a building  
[05:13] that has two parts, building parts,  
[05:15] and these parts have, each of them have surfaces  
[05:19] that represent the roof, the wall, the ground, and so on.  
[05:23] And then some of them can have a door  
[05:25] and have a window and so on.  
[05:29] And then for each of them, you create a separate geometry.  
[05:32] And then we do that because we want to make sure that we can,  
[05:36] if you want to know what is the volume of the building,  
[05:39] then we know all the different parts that we have.  
[05:42] We can calculate their volume, we know where they are,  
[05:45] and then we can get the volume of every part  
[05:48] but also of the whole building, for example.  
[05:51] Or if you want to know how many windows do we have,  
[05:54] we will count them, we know where they are, and so on.  
[05:57] So it's a way to basically lay down your building  
[06:01] by giving a good meaning for every part that you see.  
[06:05] And these are useful in wide variety of applications.  
[06:10] But this is not something that you get for free.  
[06:13] This is something that you get by doing it so manually  
[06:17] or by using advanced algorithms.  
[06:19] If you start only from a set of texture triangles,  
[06:24] then it's pretty difficult to obtain that level.  
[06:30] So that's the problem we're dealing with,  
[06:33] is that nowadays, I say relatively easy,  
[06:36] these are advanced algorithms that are used  
[06:38] to create texture measures.  
[06:40] But it's pretty easy to create these models.  
[06:43] But what we're dealing with is these are not enough  
[06:46] if we want to do analysis of a city  
[06:48] for different kinds of applications,  
[06:50] or it's impossible to do it directly.  
[06:52] Because the tools and the methods that we have to convert  
[06:55] the raw data to these models that are useful  
[06:58] for practitioners are not there yet.  
[07:01] There are many that are there, but they're not really common.  
[07:07] And many commercial software are struggling  
[07:09] with dealing with 3D features.  
[07:11] So that's a bit under which the premise  
[07:17] under which my resource group activity was created,  
[07:21] the 3D geoinformation group.  
[07:23] So we started in 2015.  
[07:26] We are the faculty of architecture  
[07:29] in the built environment.  
[07:32] And we focus on all the data that are in the city.  
[07:37] So all urban data, mostly 3D, we try to model them  
[07:41] and do something with them.  
[07:43] We're multidisciplinary groups.  
[07:45] I think we're a bit special.  
[07:47] There's the other members that meet.  
[07:49] There's Giorgio that's here.  
[07:51] There's Eva.  
[07:52] There's Taskin.  
[07:54] We are about 25 researchers,  
[07:57] all having different background,  
[07:59] but we all work on 3D city modeling.  
[08:01] So I study geometrics and engineering,  
[08:03] computer science.  
[08:05] I have colleagues who study computer science,  
[08:07] different forms of engineering and job welfare and so on.  
[08:10] And what unite us is 3D city modeling.  
[08:13] So we all cover a certain aspect of 3D city modeling  
[08:17] and we try to push the boundary  
[08:19] of what's possible with software.  
[08:24] We have a, I call it over the top,  
[08:27] we have a website that's gigantic.  
[08:30] Usually I point people to it.  
[08:32] I still think that you should at some point look at it,  
[08:35] but right now, since a month ago,  
[08:38] TU Delft decided that many of the servers are insecure.  
[08:43] So they unplug their server from our websites,  
[08:46] from the internet,  
[08:48] so they're only accessible from TU Delft.  
[08:51] I'm really angry about that.  
[08:53] So if you want to join me right now,  
[08:55] you're a farmer or a good farmer now.  
[08:58] But you cannot access the website,  
[09:00] but our website describes a lot of the activities  
[09:02] that we do as data sets, software and so on.  
[09:05] But hopefully before the end of 2020.  
[09:09] But we also have a GitHub page  
[09:13] where we publish a lot of software.  
[09:15] So we have a GitHub page where the name of our group  
[09:19] is tudelft3d on GitHub.  
[09:21] So we have a lot of projects that,  
[09:23] I will describe some of them in the coming 25 minutes.  
[09:27] A lot of them might be useful for you in your hackathon.  
[09:30] I said that we're a special group, I think.  
[09:38] I don't like the problem.  
[09:40] It's special that we cover a lot of what I call  
[09:42] the geo-information chain.  
[09:44] So if we want to create data, analyze data,  
[09:47] there's a whole pipeline where data will go through  
[09:51] from acquisition to processing to storage  
[09:54] to dissemination analysis and presentation.  
[09:57] And we cover most of that geo-information chain,  
[10:01] except acquisition that we don't do much,  
[10:03] but the rest, we have projects all over this chain.  
[10:06] So what I would like to do today is to go through  
[10:09] some of them, and I'm going to give you an example  
[10:11] of what we do with pointers to data sets  
[10:14] and to code that we have developed  
[10:17] often in collaboration with MSC students.  
[10:21] As I said, there's many applications that are possible.  
[10:26] If you have 3D city models,  
[10:28] these are just a few of what we've done  
[10:31] or what is possible.  
[10:32] So you can do energy estimation.  
[10:34] That's something that Giorgio does better than me  
[10:37] and is going to speak about it later today.  
[10:39] But something like shadow analysis is pretty simple,  
[10:43] but it's something that there's a lot of need for this.  
[10:46] Noise modeling as well, spatial planning,  
[10:49] will also specialize in wind turbulence,  
[10:52] so how to simulate the wind in the city,  
[10:55] how does it operate in the city,  
[10:57] as well with CFD, computational fluid dynamics.  
[11:00] And the same methods can be used also to do  
[11:03] dispersion tracking, so if a chemical,  
[11:07] there's a fire and something explodes  
[11:09] and there's a chemical to know where it's going to go.  
[11:14] That's also something that 3D city models,  
[11:17] that are semantics, can help people.  
[11:23] But let's start with processing and modeling  
[11:26] of raw data and how can we basically  
[11:32] reconstruct building trees and other city objects  
[11:36] that we might have.  
[11:43] We started something five years ago,  
[11:45] that was a side project that I had  
[11:47] with some PhDs and postdocs.  
[11:50] We wanted to reconstruct in 3D every building  
[11:53] in the Netherlands.  
[11:54] So that's something that we started in 2019, 20.  
[11:58] At the end of the day, one of my colleagues,  
[12:01] and I think he's now left,  
[12:03] he started his own company 3DGI now.  
[12:06] He had a pretty good algorithm to do  
[12:09] reconstruction of buildings.  
[12:11] And reconstruction of buildings in 3D,  
[12:13] that means that in the Netherlands,  
[12:15] we have footprints of every building.  
[12:17] Most European countries have these open or not.  
[12:22] And then if you take a point cloud,  
[12:24] a real point cloud that was collected  
[12:26] by airplanes flying over the country,  
[12:29] working in the Netherlands since 2005,  
[12:32] I think we have every five years  
[12:35] a new version of our national point cloud.  
[12:38] Of course, we have AHN3,  
[12:40] AHN4, AHN5…, what is called AHN.  
[12:44] It's collected and it's made freely available  
[12:46] for everyone.  
[12:48] So now many more countries have an open point cloud  
[12:52] available.  
[12:53] Some years ago, researchers around the world  
[12:56] were actually using the Dutch data  
[12:58] because they are widely available,  
[13:00] easy to download and open.  
[13:02] But basically, traditional construction  
[13:04] means that you take a footprint,  
[13:06] you take a set of points out,  
[13:08] and automatically you will reconstruct  
[13:10] a 3D version of the building.  
[13:13] We could do this, and then we decided  
[13:15] to do it for the 10.8 million buildings  
[13:18] that we have in the Netherlands.  
[13:22] And we did it at first, a bit for fun,  
[13:24] to see if it was possible.  
[13:26] And then it was possible, we put it online,  
[13:28] people started to use it,  
[13:29] and now it became pretty big  
[13:31] because every six months or every year,  
[13:34] there's funding that continued to improve it.  
[13:37] We recreate that 3D model,  
[13:39] which has 11 million buildings, actual.  
[13:43] There are called the 3DBAG,  
[13:45] but in the Netherlands you can download them,  
[13:47] play with them, modify them.  
[13:50] And the buildings are what I described  
[13:52] as semantic 3D city models  
[13:54] in the sense that you have every building  
[13:57] as an entity, there's a little bit  
[13:59] to be built attached to them.  
[14:00] You know which one is the roof,  
[14:02] you know which one is the facade, and so on.  
[14:04] And there's a lot of good attributes  
[14:06] that are there that can be used by people  
[14:09] that use different applications  
[14:12] that want to use these buildings  
[14:13] for their applications.  
[14:15] We're pretty application agnostic in the room,  
[14:17] so we just created this,  
[14:19] and then we hope that it will be useful  
[14:21] for the people.  
[14:22] And it turns out that insurance companies  
[14:24] use them to calculate volumes,  
[14:26] also calculate how many,  
[14:28] what is the area between two buildings,  
[14:30] the area of the shared wall between two buildings.  
[14:34] People use them in engineering,  
[14:36] use them for wind simulation,  
[14:38] use them for many different applications.  
[14:40] So it's been a pretty big success,  
[14:43] and our company is running it  
[14:45] in collaboration with us,  
[14:47] and it still continues all with an update  
[14:50] every six months, and it's open data.  
[14:53] The fact that it's open data also helps it.  
[14:55] I'm not sure if people would play  
[14:57] necessarily for that data set,  
[14:59] but since it's free now, it's being used a lot.  
[15:02] And that is, so if I say that all buildings  
[15:06] are not as nice as the one that I showed  
[15:08] at first from Apple,  
[15:10] I see that this is a pretty nice video,  
[15:12] I think, with shading.  
[15:13] But all buildings have no textures.  
[15:16] They don't have trees.  
[15:18] There's nothing, so they're just basically a,  
[15:20] the ground is not flat,  
[15:22] but we only have buildings.  
[15:24] But we have all the details of the buildings,  
[15:26] but they're semantic.  
[15:28] So that's what we're a bit fighting with,  
[15:30] that my parents think that the one of Mac,  
[15:33] or the one of Apple are better.  
[15:35] I think that if you want to do education,  
[15:37] this is better.  
[15:38] So this is something that needs to be reconciled.  
[15:42] The 3DBAG is also a bit special  
[15:47] because everything is open source,  
[15:49] so the code to reconstruct the building  
[15:52] is open source, and it's being used  
[15:54] by many other countries and cities.  
[15:57] There's parameters to tweak,  
[15:59] so if you want to use it in Japan,  
[16:01] for example, maybe there's parameters  
[16:03] that we can tweak in the Netherlands  
[16:05] or not perfectly for them.  
[16:06] But you can still take the code  
[16:08] and just run it with your own data.  
[16:11] What you need is own footprints  
[16:13] and own point cloud.  
[16:15] Point cloud needs to be of good quality  
[16:17] and have at least 10 points per square meter.  
[16:20] But if you have that,  
[16:21] then you can probably reconstruct it in 3D.  
[16:28] And what's special is that the whole pipeline,  
[16:30] so from collecting the data,  
[16:32] to creating the website and everything,  
[16:34] everything has been open source.  
[16:36] So you can go to 3dbag.nl  
[16:40] or the organization on GitHub is 3DBAG,  
[16:45] and then the viewer, the API,  
[16:47] everything that has been done ever  
[16:49] for the 3DBAG is online,  
[16:51] so you can just take it, fork it,  
[16:53] and replicate it for your country  
[16:55] if you want.  
[16:56] This is allowed and you can encourage it.  
[17:01] We also, I will not dive in too much  
[17:03] into these details,  
[17:04] but we reconstruct every building  
[17:06] in different level of details.  
[17:08] It's called LODs.  
[17:09] So every building is reconstructed.  
[17:11] Let's say we have a chart with an extension  
[17:13] like on the left here.  
[17:15] We reconstruct it in simple extrusion.  
[17:18] It's called LOD 1.2.  
[17:20] So basically, we take the footprint,  
[17:22] we find what is the average height of the roof,  
[17:26] and we just create a prism that looks like it,  
[17:29] and that can be used for many applications.  
[17:31] So these models have way less triangles  
[17:33] than the detailed ones.  
[17:34] They give a good approximation.  
[17:37] We do this, but this is easy.  
[17:39] With QGIS, if you have done GIS,  
[17:42] you can probably do that.  
[17:44] You just find all the points inside the polygon.  
[17:46] You get the average or the median value  
[17:49] and the next two get,  
[17:50] so that's probably easy.  
[17:51] Where it gets more interesting  
[17:53] is what we do with only 1.3,  
[17:55] so 1.3 is what we define as,  
[17:57] if there is different height, we still model them,  
[17:59] but all the roofs are horizontal.  
[18:03] We do that also because you get a simplified version  
[18:06] of the building,  
[18:07] but it's not all the details.  
[18:09] This is not used that much, to be honest.  
[18:11] We thought it would be used more,  
[18:12] but most people either use a very simple model  
[18:15] or the detailed model, as we call it,  
[18:17] LOD 2.2.  
[18:18] LOD 2.2 is the shape of the roof is modeled.  
[18:21] But we don't go as far as modeling,  
[18:24] chimneys and dormers and so on.  
[18:26] We also don't recognize semantically  
[18:29] what is a chimney or dorm.  
[18:31] So if there's a big dormer in the building,  
[18:33] it's going to be modeled as the roof.  
[18:35] But we will not detect that it's a dormer.  
[18:38] That's something that we're working on.  
[18:40] That will be more LOD 2.2.  
[18:42] This is a nomenclature that must be looked here  
[18:46] for the international standard, but also by us.  
[18:49] If you want to identify dormers  
[18:52] and have them as semantic objects,  
[18:54] then we're working on this.  
[18:56] Other people are also working on that.  
[18:58] That could be also very useful for many applications,  
[19:01] which buildings have chimneys, for example, or so on.  
[19:05] Right now we cannot do it.  
[19:06] So if your chimney is really big,  
[19:08] and then depending on the threshold  
[19:10] that you put to model,  
[19:12] then you will have the chimney part of the roof or not,  
[19:15] but we don't have any semantically yet.  
[19:17] This is something that we're working on  
[19:19] to have in the future.  
[19:21] The 3DBAG is also pretty popular, I think,  
[19:29] because we made a lot of effort  
[19:31] so that users can easily download data sets.  
[19:34] Before the 3D bar existed,  
[19:36] the Dutch government had also reconstructed  
[19:39] all the 11 million buildings in 3D,  
[19:43] but they gave them in two tiles of 6x6 kilometers  
[19:46] that were 3 gigabytes each,  
[19:48] and that was super complicated,  
[19:50] even for me that has a PhD in computer science  
[19:53] and worked with this daily  
[19:54] to extract the building that I wanted.  
[19:56] Your house is always located.  
[19:58] There's a rule that says that your house is always located  
[20:01] at a junction of four tiles of 3 gigabytes.  
[20:05] So we need to download these three filters and so on.  
[20:08] So what we did is we created a subdivision of the country  
[20:12] into a quadtree,  
[20:14] for those of you studying this.  
[20:16] Basically we have a maximum of maybe 3,500 buildings per tile,  
[20:20] and then if it's bigger than that,  
[20:22] then we subdivided the tiles.  
[20:24] It means that if you want to download something,  
[20:26] you will always download a very small tile,  
[20:29] and this tile will be, if you need the next tile,  
[20:32] it will be maybe 5 megabytes or something.  
[20:35] So it's very easy to just download what you want easily,  
[20:38] and I think that it helps people to,  
[20:40] most people really want to do,  
[20:41] they really want to see what's that data set.  
[20:44] They zoom to their house,  
[20:45] and then they want to download it, right?  
[20:47] I think that's what I did.  
[20:48] Most people do, so that's also easily possible,  
[20:51] that's a good start for people to use.  
[20:55] That's using one 3D reconstruction algorithm  
[20:58] that we have in the group,  
[20:59] but since it's very important to do good reconstruction.  
[21:02] So what I didn't say is that I showed you the video,  
[21:05] our buildings look very nice,  
[21:06] but if you start to zoom in,  
[21:08] they look a bit, not that nice, that's why I don't zoom in.  
[21:11] So if we have no rocks, we have,  
[21:14] they're not really regular,  
[21:15] so let's say you have two dormers on the roof,  
[21:18] they might not, usually,  
[21:19] they're like two meters to any wide beach,  
[21:21] like no architect, wide for something,  
[21:27] and something is bizarre,  
[21:29] but we don't have dormers that are regular,  
[21:31] they're not the same size per sink,  
[21:33] they don't enforce that,  
[21:34] and they're not necessarily with 90 degrees,  
[21:37] and girls with each other, and so on.  
[21:39] So if you start to zoom in, things get a bit jolted.  
[21:43] So we work on other, that's my colleague,  
[21:46] Liangliang Nan, that works on other algorithms  
[21:50] to reconstruct buildings,  
[21:52] and that's the same idea,  
[21:53] he takes a point cloud, which is imperfect,  
[21:56] and then he tries to reconstruct buildings  
[21:59] that are regular, if two angles are not at 92 degrees,  
[22:03] they're full back at 90,  
[22:05] if there's no more, they will be regularized  
[22:08] into same size, and so on.  
[22:11] So that code gives, when it works,  
[22:13] it gives way better result, it's also in GitHub,  
[22:15] you can use it, it's also open source,  
[22:19] and usable.  
[22:21] When it works, it's great,  
[22:23] but it doesn't work in 10% of cases,  
[22:25] maybe 10% of cases it enters an infinite loop,  
[22:29] never finishes or crashes,  
[22:31] and then you get sick, well, 10%, it's not bad.  
[22:34] I think it's not bad,  
[22:36] but 10% of we have 1 million,  
[22:38] it's still 1.1 million buildings  
[22:40] that we would need to reconstruct manually  
[22:42] or take action,  
[22:44] and also this code can take 30 seconds,  
[22:48] there's a minute per building,  
[22:50] just calculate a minute times 11 million  
[22:52] if you just want to reconstruct it twice a year,  
[22:55] that adds pretty quickly,  
[22:57] even if you have a big computer.  
[22:59] While the other one takes 0.1 second,  
[23:01] they will keep running buildings,  
[23:03] so we can reconstruct it in five, six hours,  
[23:05] the whole country, in a normal server.  
[23:08] So it's always a matter,  
[23:10] it's what you want to do,  
[23:12] if it's a minute times, I don't know,  
[23:14] maybe it has, I don't know how many buildings,  
[23:16] 50,000 buildings,  
[23:17] maybe then you need to think about  
[23:19] the time that you have,  
[23:20] what you want to do,  
[23:21] and if it's going to crash or not.  
[23:25] My colleague, Liangliang,  
[23:27] also works on other data,  
[23:29] so we're very focused on buildings,  
[23:31] because right now,  
[23:32] what people think of cities,  
[23:34] modern cities,  
[23:35] or at least, I'm biased, I guess,  
[23:37] we think of buildings,  
[23:39] but there's also trees that are going on,  
[23:41] modern trees create shade for people,  
[23:43] people want to know,  
[23:45] do I have shade in a city,  
[23:46] do you want to know the trees?  
[23:48] Trees also catch wind,  
[23:50] so they are also important,  
[23:52] if you call them wind,  
[23:53] there's a lot of applications  
[23:54] that are important,  
[23:55] so we also have code to,  
[23:57] if you have a scan of a tree,  
[23:59] if you want to reconstruct it,  
[24:01] for example, in the city,  
[24:03] to be able to put it into your software,  
[24:05] that's also something we work on,  
[24:07] we have a lot of code,  
[24:08] not really,  
[24:09] we have a lot of code for species in projects,  
[24:11] but reconstruction of trees is pretty difficult.  
[24:15] These give really good results,  
[24:17] but that was from terrestrial laser scanning,  
[24:19] so someone with a terrestrial laser scanner,  
[24:23] with a tripod, scan the tree,  
[24:25] and then code becomes soft pretty nicely,  
[24:27] but if you have a real LiDAR,  
[24:30] like we have for the whole country,  
[24:32] you don't get such good results,  
[24:33] but yet, if you look on the website,  
[24:35] and there's already,  
[24:36] but it's a start,  
[24:37] that also work up to reconstruction.  
[24:39] One way to create a really good city model  
[24:44] would also be to take BIM data,  
[24:48] IFC data that you get,  
[24:50] so another one, if you build a new building,  
[24:52] if you want to build a new building,  
[24:54] you need to submit or submit the IFC  
[24:56] to the municipality or to the government,  
[24:58] so a colleague of mine,  
[25:00] Jasper, what he did,  
[25:02] and a young things author,  
[25:03] they create a code that takes the IFC  
[25:06] and then automatically extract only the exterior envelope,  
[25:10] so we're not interested about anything  
[25:12] that's inside the doors and so on,  
[25:15] and then we construct a different level of details,  
[25:17] a building that is also compliant  
[25:19] with what we expect in GIS.  
[25:25] If I continue storage and management,  
[25:31] we use, I think Giorgio is going to speak already,  
[25:35] we use the standard CityGML,  
[25:38] so that's a standard that has been since 2006  
[25:42] to store and represent the city model,  
[25:46] I wrote it's the worst data model  
[25:48] except for all the other ones that have been tried,  
[25:51] that's a bit like kind of for the intro channel,  
[25:53] that I love to hate it,  
[25:56] but I don't know anything better that's been done,  
[25:58] so everyone uses that.  
[26:01] And the idea is the same what I said,  
[26:03] we decompose the city into objects that are useful,  
[26:07] and this list has been done by the OGC,  
[26:11] by the people who wrote the standard,  
[26:13] and everyone basically used it.  
[26:17] CityGML has different encodings,  
[26:19] you're going to see that,  
[26:20] so you can have a XML file,  
[26:22] you can have a JSON file,  
[26:24] you can also store it into a database,  
[26:26] but CityGML confusingly also means  
[26:29] that it's a data model that is developed,  
[26:31] and an encoding,  
[26:33] and these have different names.  
[26:36] I developed CityJSON with my colleagues  
[26:39] some years ago,  
[26:40] and we're still maintaining and supporting it,  
[26:43] so I'm going to speak a bit about this.  
[26:45] So CityJSON is the encoding of the CityGML data model,  
[26:50] it's an OGC standard,  
[26:52] we use JSON to store all the aspects of the city,  
[26:56] so the geometry, the attributes,  
[26:58] and the texture, and so on, it's using JSON.  
[27:03] We have a lot of software,  
[27:05] so if you go to the website,  
[27:06] and this website is working because it's not posted in the data,  
[27:10] if you go to the website,  
[27:11] you can see a lot of software that was developed  
[27:14] by PhDs and MSC students,  
[27:17] and people, a lot of people at data,  
[27:19] but also outside data,  
[27:21] that use CityJSON,  
[27:23] it's used by many cities and countries now,  
[27:26] and it's used because it supports a subset of CityGML,  
[27:30] so we decided that 10% of the features were too complex,  
[27:34] but we wanted to have something that is lean  
[27:36] and easy to use.  
[27:38] And the 3DBAG that I showed again,  
[27:41] we don't have any value in CityJSON,  
[27:45] why in alternative encoding to the CityGML,  
[27:50] we wrote a paper,  
[27:52] if you're interested in the glory details,  
[27:54] but basically, I think that XML used to be the key 20 years ago,  
[27:59] but now most developers don't really want that,  
[28:01] this international standard is also putting very quickly to JSON,  
[28:05] so we move,  
[28:07] but one reason was surface city,  
[28:09] and also work from day and machine learning ready,  
[28:12] it's a way simpler format to manipulate.  
[28:15] So something that was impossible some years ago,  
[28:18] two of my MSC students just developed,  
[28:20] there's just a website where you take a file,  
[28:23] you drag it, and you can visualize it.  
[28:25] Sounds simple, but five years ago,  
[28:27] that was still something that was pretty amazing.  
[28:30] Now with LLMs, it's less amazing,  
[28:32] but I still find it nice that two students  
[28:34] develop this pretty good.  
[28:37] So we have our website, all the information,  
[28:39] also this one works, cityjson.org,  
[28:42] so if you only use it, there's examples,  
[28:44] and D-model data and software,  
[28:47] and there's also everything is on.  
[28:55] Another project is that I want you to be aware of,  
[29:00] it's quality control of 3D city models,  
[29:03] that's what we've done in the group,  
[29:05] so that's a software I started 2010,  
[29:08] I think, and I still maintain that it's used a lot.  
[29:11] It's a software that basically checks if models have errors,  
[29:15] so this is all real data set through D-City models  
[29:19] that are openly available in Germany  
[29:22] and other moments Canada, I think different countries,  
[29:25] and a lot of them have errors,  
[29:27] I don't have time to go through all of them,  
[29:29] but some of them have surfaces that are self-intercepting,  
[29:34] and have the wrong architecture,  
[29:36] some of them forgot to put completely one wall of a building,  
[29:40] and if you look at the 3D model,  
[29:42] it's too big for a human to just see them,  
[29:44] so I wrote a software that basically takes a 3D city model  
[29:48] and files just for all these errors and gives them to you,  
[29:52] and if there's errors, then that's your job to fix them.  
[29:57] We work on automatic repair,  
[29:59] but automatic repair is pretty compact,  
[30:01] we don't have a single product yet,  
[30:03] but at least you know if you have errors,  
[30:05] and you can try to fix them,  
[30:09] so that's called val3dity,  
[30:11] also when source, you can download just a binary and it works.  
[30:16] I say that because geometric validity is something  
[30:19] that many people don't pay attention to,  
[30:21] but if you speak to users,  
[30:23] if you want to do all the applications that I mentioned before,  
[30:26] wind modeling, pollution, tracking,  
[30:29] a lot of the applications, not all of them,  
[30:31] you need to have good geometry, good quality of data.  
[30:35] If you have missing faces,  
[30:37] if you have things that are not watertight,  
[30:39] it's possible that the software you're using downstream  
[30:42] will not work,  
[30:44] so we pay a lot of attention to geometry validity,  
[30:48] and 3DBAG, what we did is we embedded the validation  
[30:52] in the process,  
[30:54] and now we've achieved 98% or 99% even recently,  
[30:58] so all the buildings that we download,  
[31:00] that 99% are valid,  
[31:03] which allows you to directly convert them  
[31:06] to another format to use them in application,  
[31:08] and so if it wasn't against them,  
[31:10] it's possible that some applications don't have requirements,  
[31:13] but most of them work.  
[31:15] But you can see in the building,  
[31:17] if you think of the building,  
[31:18] there's a validity code,  
[31:20] if the list is empty,  
[31:21] it means that it's valid, for example,  
[31:23] so you can just use it directly.  
[31:25] Now you might see 1% of 11 million,  
[31:28] it's still kind of another building that are embedded,  
[31:30] I know, but it's only five minutes.  
[31:40] Dissemination, that's something new that we're working on,  
[31:43] maybe you heard of cloud optimized GIS formats,  
[31:46] this is pretty new,  
[31:48] this is the idea that GIS formats come from the past,  
[31:53] and they are very difficult to obtain to download,  
[31:56] datasets are getting bigger and bigger,  
[31:59] so basically the idea is to put big files on the internet,  
[32:03] on a server-less server,  
[32:05] on an S3 object storage,  
[32:08] and then have five formats that are binary  
[32:11] and are self-indexing,  
[32:13] I don't have that much to speak about this,  
[32:15] there's a cloudnativegeo.org,  
[32:18] very interesting,  
[32:19] but there's some cloud optimized format for point cloud,  
[32:24] for geo data, for vector data,  
[32:26] also vector data, and for raster,  
[32:29] and what we're working on recently,  
[32:31] I have an NSE student who's an NSE that's working on  
[32:35] converting these or adapting and notifying these  
[32:38] so that they are valid, also for 3D geometries,  
[32:41] for 3D CD model,  
[32:42] so instead of having text files, JSON,  
[32:46] we're having binary files that we can house easily,  
[32:50] download, and it's way better for the user,  
[32:53] faster and so on,  
[32:54] we'll just give an example in a second,  
[32:56] so we have two formats,  
[32:57] CityParquet and FlatCityBuf,  
[33:00] and just a very simple,  
[33:02] this is work in progress,  
[33:03] the CityParquet,  
[33:05] we're writing the paper at the moment,  
[33:07] but if we were to store all the 11 million buildings  
[33:10] of the Netherlands in JSON,  
[33:11] it's 65 gigabytes,  
[33:13] it's about 400 gigabytes if you have CityGML XML,  
[33:17] and then if we use CityParquet,  
[33:20] we have 14 gigabytes,  
[33:22] but the advantage is that  
[33:23] instead of having thousands of files,  
[33:25] we have one file that we put on the website,  
[33:27] and there's an index there,  
[33:29] and if someone says,  
[33:30] I want my house,  
[33:31] it takes two seconds,  
[33:32] and we just crop what you want  
[33:34] without downloading everything.  
[33:36] This is not because of us,  
[33:37] this is because of Parquet,  
[33:39] this is something else,  
[33:40] but this is something that I'm pretty interesting,  
[33:42] that's what I'm the most excited about  
[33:46] for the next future about working with this.  
[33:50] So yeah, if you're interested,  
[33:52] you can read,  
[33:53] it's open,  
[33:54] but we're doing right now,  
[33:56] and if you want to use it,  
[33:58] you can contact us.  
[34:02] Last part, we have analysis,  
[34:06] what I wanted to say,  
[34:07] we do simulation in CT,  
[34:09] I mentioned it a bit,  
[34:10] but that's my colleague,  
[34:11] Clara García-Sánchez.  
[34:14] So if you want to do simulation with CFD,  
[34:17] what is important is that geometry  
[34:20] needs to be,  
[34:21] all of the buildings that you have  
[34:22] need to be watertight.  
[34:24] There cannot be any error,  
[34:27] there cannot be duplicated surfaces,  
[34:29] there cannot be anything in the geometry,  
[34:32] and that is valid for every building  
[34:34] that you have,  
[34:35] but also for the terrain.  
[34:37] And Clara joined our group  
[34:39] because she worked as a wind engineer,  
[34:43] and for her to create a city  
[34:44] was taking a month maybe of work,  
[34:47] because it was all manual work  
[34:48] that she needed to do,  
[34:49] partly semi manual.  
[34:51] And when she joined our group,  
[34:53] we had a PhD in common,  
[34:55] that's not finished yet,  
[34:56] but we shall graduate next year,  
[34:58] don't you worry.  
[34:59] He created a City4CFD,  
[35:01] which means that he takes building data,  
[35:03] and then he modifies them  
[35:05] so that their CFD will be included,  
[35:07] and after he processed all the data,  
[35:10] and with the CFD software,  
[35:12] he can just do file open,  
[35:13] read it,  
[35:14] and it's going to work.  
[35:15] So it's going to be ready for this,  
[35:16] it's called City4CFD,  
[35:18] it's also open source,  
[35:20] and that they also found the same idea  
[35:23] that I described,  
[35:24] that brings them,  
[35:25] and it's for all their requirements for CFD,  
[35:28] and it's especially used for the software OpenFOAM,  
[35:31] which is CFD open software,  
[35:34] but it could be used by other ones.  
[35:39] And then my last slide,  
[35:41] that was a bit with Giorgio,  
[35:42] which is going to speak about it later,  
[35:44] we also work on energy,  
[35:46] so these models,  
[35:47] we internally,  
[35:48] we focus mostly on two applications,  
[35:50] wind and energy,  
[35:51] energy at district level,  
[35:53] so every building will have an estimation  
[35:55] of the energy that it's using.  
[35:58] And we're also working with ADEs,  
[36:02] these are extensions to the 3D city model standard,  
[36:06] so CityGML,  
[36:07] so that we can do specific applications.  
[36:09] So the standard,  
[36:10] that's prior,  
[36:11] where I said build entries and so on,  
[36:13] but they don't go into details  
[36:15] for specific applications.  
[36:17] So it's possible that you want to describe  
[36:20] or describe,  
[36:21] define your own specificities  
[36:23] of your application,  
[36:25] for Giorgio's energy,  
[36:27] he's going to speak about that,  
[36:28] but we also work on extending the standard  
[36:30] so that it can be useful for applications,  
[36:33] but it can also be for your application,  
[36:35] if you think that electricity models  
[36:36] are important for you,  
[36:38] and you don't have all the details  
[36:40] in the standard that you need,  
[36:42] you can also extend them  
[36:44] and work with them and continue,  
[36:46] that's also a possibility.  
[36:48] But I've said enough.  
[36:50] Some type of questions.  
[37:05] How do you see it related to,  
[37:07] let's say, when it comes to  
[37:09] making the homework,  
[37:11] we know now,  
[37:12] as a practice of synchronization,  
[37:14] do you see it becoming an OGC standard,  
[37:17] or do you see it in OGC?  
[37:20] So there's two questions.  
[37:22] We also use 3D Tiles,  
[37:23] so everything we're doing is useful for analysis,  
[37:26] it's not for web visualization.  
[37:28] So if you have 10-million buildings,  
[37:30] and if you want to visualize them efficiently,  
[37:33] the best way is to use 3D Tiles.  
[37:35] I didn't really put it there  
[37:37] because we don't work purely on visualization,  
[37:40] but the viewer of 3DBAG  
[37:43] is using 3D Tiles,  
[37:45] so we take all our buildings  
[37:47] and we have converted directly  
[37:49] from the CityJSON in our case  
[37:51] to 3D Tiles,  
[37:52] and we store the tiles,  
[37:54] which is the way that we have to visualize them.  
[37:56] That's what I would continue to do.  
[37:58] I think it's the best standard to use  
[38:00] at the moment.  
[38:01] And your second question,  
[38:03] no, so FlatCityBuf will not replace any of this.  
[38:06] Will it become an international standard?  
[38:11] I think not,  
[38:12] because I didn't really like the process  
[38:14] of going through this standardization myself.  
[38:17] It was a good time for the government,  
[38:19] the human movement,  
[38:20] and the government wanted to do it,  
[38:22] I got help.  
[38:23] But it's not something I really enjoyed  
[38:25] as a researcher,  
[38:26] to go through that coordination process.  
[38:28] Interesting.  
[38:29] But if someone wants to do it,  
[38:31] I will go with them.  
[38:35] Yeah, I think many of us can relate to that also  
[38:38] at the building level,  
[38:39] with all the standards initiatives we have,  
[38:42] and maybe in that regard.  
[38:43] So many of us work at building level  
[38:46] or even smaller system level also.  
[38:49] And I think, historically,  
[38:51] there has always been this,  
[38:53] I don't know if I should call it tension,  
[38:55] or ongoing effort and attempt to bring  
[38:59] the big world, the GIS world,  
[39:02] so the building and the city scales together.  
[39:05] And many say that that's meaningless,  
[39:09] obviously for the reasons of different scales  
[39:12] and that and what are the similarities and so on.  
[39:14] Others keep trying, integrating in the GIS,  
[39:17] how do you see the building  
[39:19] and how do you see the scale of the light there?  
[39:21] So what we've done,  
[39:23] that's what I showed,  
[39:25] for me, personally,  
[39:27] that's what I've done,  
[39:29] this project,  
[39:30] so we take them data,  
[39:32] we remove all the interior that we don't need,  
[39:34] we try only to find the exterior  
[39:37] and then we reconstruct it  
[39:39] and then we output it into GIS,  
[39:41] for that CityJSON, for example,  
[39:43] or OBJ or something like this.  
[39:45] Is that integration?  
[39:47] No, it's not really integration,  
[39:49] that's mostly a conversion for use and another software,  
[39:52] I'm aware.  
[39:53] But for me, this is,  
[39:55] I think at the moment,  
[39:56] this is the best that we can do  
[39:58] because these two standards are pretty complex,  
[40:01] but I know that IFC then is even more complex  
[40:04] than what we have.  
[40:06] So adding one level of complexity  
[40:09] by adding the GIS needs to them  
[40:11] would be not welcome  
[40:13] and the other way around also  
[40:15] wouldn't really be welcome.  
[40:16] So I think if we have good tools  
[40:19] that could go both ways,  
[40:20] I think this one works,  
[40:22] but I haven't really tested the latest version myself.  
[40:25] I think there's quick software  
[40:27] to convert back and forth.  
[40:29] I still think that there's different application software  
[40:32] that can process things  
[40:34] on one side of the spectrum and the other one.  
[40:37] So that's the best answer I can give you.  
[40:43] Just my opinion,  
[40:47] and maybe also as a colleague of Hobo,  
[40:50] we should also put the terms in the right perspective,  
[40:53] meaning is, of course,  
[40:55] affecting the new building stock.  
[40:57] And it's about 1%, 2%, 3%,  
[40:59] it's getting more and more.  
[41:01] But we are dealing with existing building stock,  
[41:03] which is 90%,  
[41:05] and there we have no wind data.  
[41:07] So moving towards what we will call it  
[41:10] an LOD3 or maybe even integrating data from Canasta,  
[41:13] we have a world of data which is still not integrated.  
[41:16] It will never go to the level of BIM,  
[41:18] but probably will allow us to go into the details  
[41:22] of, let's say, thermal zones.  
[41:25] I will show something later about that.  
[41:28] I think BIM has, as Hugo said,  
[41:31] the potential of giving us a lot of information,  
[41:33] but we should put it into the context.  
[41:36] How many, which kind of buildings  
[41:38] are going to be in the next 20 years,  
[41:41] it's more and more.  
[41:43] Thank you.  
[42:48] These are called the...  
[42:57] So we have these,  
[42:59] but some people have developed others,  
[43:01] but basically we try to say  
[43:03] what do we want for application,  
[43:06] and then we reconstruct that.  
[43:09] But it's rare that we develop buildings  
[43:12] for a single application, at least in my group.  
[43:14] We try to be agnostic.  
[43:16] So if I do reconstruction,  
[43:17] I would like them to be useful  
[43:19] for living in the application.  
[43:21] So we don't really say we're going to remove  
[43:23] the really more good details that we can  
[43:26] and we're going to see later.  
[43:27] But we reconstruct our buildings  
[43:29] in the three different levels  
[43:31] for three different use cases potentially.  
[43:35] So that's what we do.  
[43:37] But also, there's many things that are already  
[43:40] developed to reconstruct.  
[43:41] So door mirrors and windows  
[43:43] and doors and chimneys.  
[43:45] It's not only that we don't want to,  
[43:47] but often the data doesn't allow you to do it.  
[43:49] You need to have really good point clouds.  
[43:52] You need to have really good algorithms.  
[43:54] And even if you have a good point cloud,  
[43:56] depending on where the airplane was flying,  
[43:58] you might see a side and up and so on.  
[44:00] So that's something that we are really struggling with.  
[44:03] And you know, roof overhangs.  
[44:05] So our buildings don't have them,  
[44:07] and we roof overhangs.  
[44:09] We work with some students  
[44:11] and they seek to identify overhangs.  
[44:13] But if you only have one door data,  
[44:15] it's again super complicated.  
[44:17] There's a lot all the time.  
[44:19] So usually we do this because that's the best  
[44:21] LOD 2.2 and 0.8.  
[44:23] That's the best that we can do at the moment.  
[44:25] And we take that from most applications.  
[44:30] It's necessary.  
[44:32] But all buildings are at stake during the application.  
[44:36] So we would like to,  
[44:37] we would like most people to do that.  
[44:46] Okay, so, okay.  
[44:48] Because my question was more like,  
[44:50] I understand that you're trying to believe those  
[45:17] or maybe I can.  
[45:20] I understand your question.  
[45:22] So it's the F42 extra.  
[45:30] So that's my intention.  
[45:37] No, these are the achievements  
[45:39] by speaking to many agencies in Europe.  
[45:42] Many people, the roof overhangs are important,  
[45:45] but I can also imagine that they're very much working.  
[45:47] So that's why these two are separate.  
[45:49] But this, if we could, many people,  
[45:51] also my students that did the MSC  
[45:53] just to identify roof overhand,  
[45:55] it was played by the IGN in France.  
[45:57] In my opinion, agencies of France  
[45:59] have ~80 million buildings (?)  
[46:01] and they would like to have exactly these to know.  
[46:04] Because if you do this,  
[46:06] then the footprint that you have is bigger  
[46:08] and it is, and everything, so the volume is bigger.  
[46:10] So for very simple application,  
[46:12] they would like to know  
[46:14] if their front is between these cases.  
[46:15] So they are, it's not only modeling exercise.  
[46:18] This is also asking users.  
[46:37] So you only have little data.  
[46:39] What kind of other types of data do you think  
[46:41] in your expertise,  
[46:44] what actually are you talking to for years?  
[46:46] In your research,  
[46:48] I heard, for example,  
[46:50] that Boc Mungo had a lot of data  
[46:52] that they collected  
[46:54] without understanding to build  
[46:56] like a job delivery thing.  
[46:58] What's, yeah, I'm just curious,  
[47:00] what could it be?  
[47:02] So right now, when you're within  
[47:04] also street view metrics,  
[47:06] so there's like Google Street View  
[47:08] but you're not allowed to use Google Street View  
[47:10] for legal reasons.  
[47:12] But there's a website called Mapillary.  
[47:14] So maybe you've seen Mapillary  
[47:16] is basically people driving with their iPhone  
[47:18] on their dash or on their helmet,  
[47:22] on their bicycle,  
[47:24] and then it's Street View from users  
[47:26] and you can use it.  
[47:27] In the Netherlands, it's pretty good.  
[47:28] But it's not as good as Google Street View.  
[47:31] And so, with these, if it was good,  
[47:34] we could use it to identify  
[47:36] what we're having or what we tried  
[47:38] to do for windows and doors  
[47:41] and all the fast apps that would be pretty good.  
[47:43] But we don't have any information  
[47:45] because often my door is oblique  
[47:47] so that we don't really see sometimes fast apps.  
[47:49] We have nothing.  
[47:50] So what we're trying to use  
[47:52] is mostly street view metrics.  
[47:54] But the part is using an iPhone  
[47:56] or using an Android  
[47:58] or using something else.  
[47:59] We all have different geometry.  
[48:00] So there's a lot of errors.  
[48:01] There's no consistency.  
[48:03] We don't necessarily have the camera,  
[48:05] the parameter of the camera, and so on.  
[48:07] So that's something that needs to be corrected.  
[48:10] You need a lot of computing power.  
[48:12] But for us, that would be the best way.  
[48:14] We have something at high view,  
[48:16] high to see on the fast app, and so on,  
[48:19] to work on these models.  
[48:22] We try to reconstruct these models  
[48:24] with a depth matching of images.  
[48:26] So if you have the images that I showed  
[48:28] in Apple to reconstruct the 3D model,  
[48:30] you can obtain a point out  
[48:32] that this one is really noisy.  
[48:34] It's getting better.  
[48:35] It's really noisy.  
[48:36] And all the noise make the rules less flat  
[48:38] and more important.  
[48:39] So LiDAR is still way better.  
[48:41] LiDAR can attract its vegetation.  
[48:43] So you can easily remove vegetation.  
[48:45] You can remove any other object.  
[48:47] It's easy to identify your names.  
[48:49] So that's the LiDAR is still key  
[48:52] for these applications.  
[48:55] Thank you very much for that.  
[49:02] This was very, very appreciated.  
[49:04] Thank you very much for the insight.  
[49:07] Thanks for the questions as well.  
[49:10] And I would like to, besides,  
[49:13] give a hand to Google,  
[49:15] also invite you to get some coffee  
[49:17] and sweets after that.  
[49:19] Thank you.  
