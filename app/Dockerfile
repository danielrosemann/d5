# [L01] this line picks the starting image for the build stage
# it gives a small base with the needed build tools inside
# starting from a tiny base keeps the early steps fast
# without it later build steps would have no place to run
FROM node:20-slim AS build
# [L02] this blank line splits the base pick from the folder setup
# it gives the eye a rest between two unlike parts
# it helps a tired reader see stage start clearly
# it does not change how the image build runs at all

# [L03] this line sets the work folder for the next steps
# all following file moves and runs happen inside it
# a fixed folder keeps paths short and easy to follow
# without it later steps would scatter across odd spots
WORKDIR /src
# [L04] this line copies in the manifest that lists needed parts
# copying it first helps later steps reuse saved work well
# it keeps the list step apart from the rest of the files
# without it the later fetch step would have no list
COPY package.json package-lock.json ./
# [L05] this line fetches all the parts named in the manifest
# it gets the build ready before true files are copied in
# doing this early saves time when only code changes later
# without it later build work would miss its helpers
RUN npm ci
# [L06] this line copies in the top level build input files
# these two files shape how pages are put together
# bringing them now keeps build inputs with the fetched parts
# without them the later build would have no shape to follow
COPY index.html vite.config.js ./
# [L07] this line copies in the main code folder
# it brings the true page and logic files into the image
# keeping code apart makes each copy step easy to see
# without it the build would have no code to shape
COPY src/ ./src/
# [L08] this line copies in the folder of plain shared files
# these are pictures and other bits that need no build step
# they ride along so the final output has them in place
# without them the built site would miss its plain files
COPY public/ ./public/
# [L09] this line turns the code into plain output files
# it makes the final bundle that can be served as is
# doing it here keeps heavy work in the first stage only
# without it there would be no output to share later
RUN npm run build
# [L10] this blank line splits the build stage from the run stage
# it marks the end of file making and the start of serving setup
# it helps a tired reader see the two stages apart
# it does not change how the image build runs at all

# [L11] this line picks a small fresh base for the final run
# it starts a clean stage without the earlier heavy tools
# a tiny final base keeps the shipped image light and quick
# without it the final serve would carry unneeded weight
FROM python:3.11-slim
# [L12] this blank line splits the base pick from the folder setup
# it gives the eye a rest between two unlike parts
# it helps a tired reader see stage start clearly
# it does not change how the image build runs at all

# [L13] this line sets the work folder for the final stage
# all serving files will live inside this one spot
# a fixed spot keeps the run layout simple to picture
# without it later copies would land in odd places
WORKDIR /srv
RUN groupadd --system d5 && useradd --system --gid d5 d5
# [L14] this line brings the built output from the first stage
# it copies only the finished files and not the heavy tools
# moving just output keeps the final image small and neat
# without it there would be nothing to serve
COPY --from=build --chown=d5:d5 /src/dist ./dist
# [L15] this line copies in the small file that serves output
# it answers requests and returns the built files
# keeping the server file with output makes the run whole
# without it the image could not answer any request
COPY --chown=d5:d5 server.py ./
# [L16] this line copies in the folder of stored content files
# these files sit beside output so both can be served
# keeping them in the image means no extra fetch at run time
# without them stored file requests would miss
COPY --chown=d5:d5 segments ./segments
# [L17] this blank line splits file copies from the run settings
# it marks the end of copies and the start of launch facts
# it helps a tired reader see the last group clearly
# it does not change how the image build runs at all

# [L18] this line notes which number the serve step will use
# it tells readers and tools where to send requests
# noting it here keeps the run fact clear and in one spot
# without it the port choice would be easy to miss
EXPOSE 3000
# [L19] this line sets a run time fact for the port number
# it makes the same number known inside the running image
# keeping it as a named fact lets the serve file read it
# without it the serve step might look in the wrong place
ENV PORT=3000
# [L20] this line sets the launch act when the image starts
# it runs the serve file so requests get answers
# having one clear launch act makes start ups easy to trust
# without it the image would start and do nothing
USER d5:d5
CMD ["python3", "server.py"]
