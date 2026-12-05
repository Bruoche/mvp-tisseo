package main

import (
	"fmt"
	"os"
	"strings"

	"github.com/Bruoche/messagerie-tr/pkg/ext"
	"github.com/Bruoche/messagerie-tr/pkg/log"
	"github.com/Bruoche/messagerie-tr/pkg/request"
	"github.com/Bruoche/mvp-tisseo/back/internal/stops"
)

const EnvServer = "TISSEO_BACK_SERV_NAME"
const EnvPort = "TISSEO_BACK_PORT"

var Serv string

func main() {
	s, ok := getEnv(EnvServer)
	Serv = s
	if !ok {
		log.Info("Aucun nom de serveur défini.")
	} else {
		log.Info("Running on %s.", Serv)
	}
	port, ok := getEnv(EnvPort)
	if !ok {
		log.Debug("No port given at environnement variable %s", EnvPort)
		port = "8080"
	}
	request.Serve(":"+port, false,
		request.MakePath(ext.GET, "/", request.String(request.Index)),
		request.MakePath(ext.GET, "/health", request.String(GetHealth)),
		request.MakePath(ext.GET, "/server", request.String(GetServer)),
		request.MakePath(ext.GET, "/stops", request.Json(sourcedRequest(stops.All))),
		request.MakePath(ext.GET, "/stop/:id", request.Json(sourcedRequest(stops.ListHoursAt))),
		request.MakePath(ext.GET, "/lines", request.Json(sourcedRequest(stops.ListLines))),
		request.MakePath(ext.GET, "/line/:id", request.Json(sourcedRequest(stops.GetLinePath))),
	)
}

type sourcedResponse[T any] struct {
	Origin string `json:"origin"`
	Object T      `json:"object"`
}

func Sourced[T any](response T) sourcedResponse[T] {
	return sourcedResponse[T]{
		Origin: Serv,
		Object: response,
	}
}

func sourcedRequest[T, H, Q any, PH request.RequestParam[H], PQ request.RequestParam[Q]](
	handler func(PH, PQ) (T, error),
) func(PH, PQ) (sourcedResponse[T], error) {
	return func(h PH, q PQ) (sourcedResponse[T], error) {
		r, err := handler(h, q)
		return Sourced(r), err
	}
}

func GetServer(*request.NoParam, *request.NoParam) (string, error) {
	server, ok := getEnv(EnvServer)
	if !ok {
		return "", &request.ErrorResponse{
			Code: 404,
			Err:  fmt.Sprintf("Nom du serveur non défini. Veuillez définir la variable d'environnement \"%s\".", EnvServer),
		}
	}
	return server, nil
}

func GetHealth(*request.NoParam, *request.NoParam) (string, error) {
	return "ok", nil
}

func getEnv(key string) (string, bool) {
	for _, env := range os.Environ() {
		pair := strings.SplitN(env, "=", 2)
		if pair[0] == key {
			return pair[1], true
		}
	}
	return "", false
}
