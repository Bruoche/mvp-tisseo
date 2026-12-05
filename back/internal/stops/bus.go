package stops

import (
	"fmt"
	"math/rand"
	"slices"

	"github.com/Bruoche/messagerie-tr/pkg/request"
)

func Stops(names ...string) []Stop {
	stops := make([]Stop, len(names))
	for id, name := range names {
		stops[id] = makeStop(id+1, name)
	}
	return stops
}

var stops = Stops(
	"Plantanes",
	"Glamancourt",
	"Morneaux",
	"Pormes Carroussel",
	"Boiteaux Blanc",
	"Glannes",
	"Gémistres",
	"Gosansseaux",
	"Poissac",
	"Clamoreaux",
	"Clomansourt",
	"Pluituis",
	"Flip",
	"Glaps",
	"Clommes",
)

func Lines(stops []Stop, nb int) []Line {
	lines := make([]Line, nb)
	candidates := slices.Clone(stops)
	minStops := min(5, len(candidates))
	maxStops := min(20, len(candidates))
	randRange := maxStops - minStops
	for i := range nb {
		rand.Shuffle(len(stops), func(i, j int) {
			candidates[i], candidates[j] = candidates[j], candidates[i]
		})
		served := candidates[:minStops+rand.Intn(randRange)]
		lines[i] = RandomLine(fmt.Sprintf("L%d", i+1), served[0], served[1:]...)
	}
	return lines
}

var lines = Lines(stops, 5)

type StopResponse struct {
	ID   string `json:"id"`
	Name string `json:"name"`
}

func All(*request.NoParam, *request.NoParam) ([]StopResponse, error) {
	response := make([]StopResponse, len(stops))
	for i, stop := range stops {
		response[i] = StopResponse{
			ID:   stop.ID,
			Name: stop.Name,
		}
	}
	return response, nil
}

type Pass struct {
	line string
	time minutes
}

type PassResponse struct {
	Line string `json:"line"`
	Time string `json:"time"`
}

func ListHoursAt(_ *request.NoParam, stop *Stop) ([]PassResponse, error) {
	passes := []Pass{}
	for _, line := range lines {
		passTimes := line.StopsAt(stop.ID)
		for _, time := range passTimes {
			passes = append(passes, Pass{
				line: line.Name,
				time: time,
			})
		}
	}
	slices.SortFunc(passes, func(first Pass, second Pass) int {
		return int(first.time - second.time)
	})
	response := make([]PassResponse, len(passes))
	for i, pass := range passes {
		response[i] = PassResponse{
			Line: pass.line,
			Time: pass.time.ToString(),
		}
	}
	return response, nil
}

func ListLines(*request.NoParam, *request.NoParam) ([]string, error) {
	response := make([]string, len(lines))
	for i, line := range lines {
		response[i] = line.Name
	}
	return response, nil
}

func GetLinePath(_ *request.NoParam, q *Line) ([]Stop, error) {
	response := make([]Stop, len(q.Path)+1)
	response[0] = q.Start
	for i, path := range q.Path {
		response[i+1] = path.destination
	}
	return response, nil
}
