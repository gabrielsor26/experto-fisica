# To learn more about how to use Nix to configure your environment
# see: https://developers.google.com/idx/guides/customize-idx-env
{ pkgs, ... }: {
  # Which nixpkgs channel to use.
  channel = "stable-24.05"; # or "unstable"

  # Use https://search.nixos.org/packages to find packages
  packages = [
    # Installs Node.js version 20
    pkgs.nodejs_20
  ];

  # Sets environment variables in the workspace
  env = {};

  idx = {
    # Search for the extensions you want on https://open-vsx.org/ and use "publisher.id"
    extensions = [
      # Extension for Gemini integration
      "google.gemini-cli-vscode-ide-companion"
      # Recommended extension for JavaScript and TypeScript linting
    #  "dbaeumer.vscode-eslint"
    ];

    # Enable previews
    previews = {
      enable = true;
      previews = {
        web = {
          # Command to run your development server.
          # It uses the $PORT variable provided by IDX to expose the server.
          command = ["npm" "run" "dev" "--" "--port" "$PORT"];
          manager = "web";
        };
      };
    };

    # Workspace lifecycle hooks
    workspace = {
      # Runs when a workspace is first created
      onCreate = {
        # Install project dependencies automatically
        npm-install = "npm install";
        # Open editors for the following files by default, if they exist:
        default.openFiles = [ ".idx/dev.nix" "README.md" "App.tsx"];
      };

      # Runs when the workspace is (re)started
      onStart = {
        # The development server is already started by the "previews" configuration,
        # so no extra command is needed here.
      };
    };
  };
}
