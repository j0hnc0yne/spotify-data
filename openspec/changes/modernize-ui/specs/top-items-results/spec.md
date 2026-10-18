# Spec Delta

## Purpose

Presents the signed-in user's fetched top songs or artists as a ranked, scannable list. For songs, it lets the user save the list as a new Spotify playlist.

## ADDED Requirements

### Requirement: Ranked result rows
Each returned item SHALL appear as a row in the order Spotify returned it. A row shows the item's rank (starting at 1) and its name. For songs, the row also shows the song's artists as a comma-separated list.

#### Scenario: Song row
- **WHEN** the results contain a song "Song A" by "Artist X" and "Artist Y" in first position
- **THEN** the first row shows rank 1, "Song A" and "Artist X, Artist Y"

#### Scenario: Artist row
- **WHEN** the results are artists
- **THEN** each row shows its rank and the artist name, with no secondary artist line

### Requirement: Result artwork
Each row SHALL show a square thumbnail: the album image for a song, or the artist image for an artist. When the item has no image, the row SHALL show a neutral placeholder of the same size, so rows stay aligned. Thumbnails SHALL have alt text naming the album or artist.

#### Scenario: Image available
- **WHEN** a song's album has images
- **THEN** its row shows the album image as a square thumbnail

#### Scenario: Image missing
- **WHEN** an artist has an empty images list
- **THEN** its row shows a placeholder the same size as the other thumbnails

### Requirement: Long names do not break layout
Rows SHALL keep their alignment when names are long. Text that does not fit SHALL be truncated with an ellipsis instead of overflowing horizontally.

#### Scenario: Long song title on mobile
- **WHEN** a song title is longer than the row width at 375px
- **THEN** the title is truncated with an ellipsis, and the page has no horizontal scroll

### Requirement: Create playlist from songs
When the results are songs, the app SHALL offer a "Create playlist" button above the list that creates a new playlist from the listed songs, in order. It SHALL NOT be offered for artist results. The button SHALL be disabled while the playlist is being created.

#### Scenario: Create playlist
- **WHEN** the user clicks "Create playlist" on song results
- **THEN** a new playlist is created containing the listed songs in rank order, and a link to open it in Spotify appears in a new tab

#### Scenario: Artists have no playlist action
- **WHEN** the results are artists
- **THEN** no create-playlist button is shown

#### Scenario: No duplicate playlists
- **WHEN** the user clicks "Create playlist" again while creation is in progress
- **THEN** no second playlist is created

### Requirement: Results reflect the submitted type
The results SHALL be rendered according to the item type that was submitted with the request. Changing the Type control afterward SHALL NOT change how the existing results are shown.

#### Scenario: Type changed after fetch
- **WHEN** the user fetches songs and then switches the Type control to artists without submitting
- **THEN** the song results, including the create-playlist button, stay displayed unchanged
