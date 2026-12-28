// www.bbyteeth.fyi sends every visitor to the same page on bbyteeth.fyi.
export default {fetch(request){const url=new URL(request.url);url.protocol='https:';url.hostname='bbyteeth.fyi';return Response.redirect(url.href,301);}};
